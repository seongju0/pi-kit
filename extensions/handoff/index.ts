import { defineTool, type ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { Type } from "typebox";
import { start } from "./start.ts";

const text = () => Type.String({ minLength: 1 });
const optionalText = () => Type.Optional(text());
const choice = (values: string[]) => Type.String({ enum: values });
const parameters = Type.Object({
  cwd: optionalText(), space: Type.Optional(Type.String({ minLength: 1, description: "Exact existing local space ID or name; omitted uses the caller's space." })), name: optionalText(), model: optionalText(), thinking: optionalText(),
  task: optionalText(), permissions: optionalText(),
  context: Type.Optional(Type.Object({
    projectId: text(), sources: Type.Optional(Type.Array(Type.String({ minLength: 1, maxLength: 4096 }), { maxItems: 32 })),
  }, { additionalProperties: false })),
}, { additionalProperties: false });
const outputSchema = Type.Object({
  status: choice(["ready", "blocked", "uncertain"]), stage: text(), creation: choice(["no", "yes", "unknown"]), reason: text(), attemptId: text(),
  callerTerminal: optionalText(), spaceId: optionalText(), tabId: optionalText(), modPaneId: optionalText(), hostTerminal: optionalText(), hostPid: Type.Optional(Type.Integer({ minimum: 1 })),
  cwd: optionalText(), sessionFile: optionalText(), backendReady: Type.Boolean(),
  instructionDelivery: choice(["not_requested", "not_sent", "unknown", "observed"]),
  handoffPath: optionalText(), handoffRetained: Type.Boolean(), handoffRead: choice(["unverified", "not_requested"]), contextConfirmation: choice(["unverified", "not_requested"]),
}, { additionalProperties: false });

export default function (pi: ExtensionAPI) {
  // Registration/discovery has no filesystem, config, CLI or watcher effects.
  pi.registerCommand("handoff", {
    description: "Ask the current agent to open a fresh foreground native Pi chat, optionally with a scoped task",
    handler: async (args, ctx) => {
      if (!ctx.isIdle() || ctx.hasPendingMessages()) {
        ctx.ui.notify("Handoff needs an idle caller with no pending messages; nothing queued or launched.", "warning");
        return;
      }
      pi.sendUserMessage(args.trim()
        ? `Use handoff_start for this independent native Pi chat request. Prepare a scoped task, separate current permissions and relevant existing Context references; ask about material ambiguity. Do not summarize the whole conversation or inherit approvals. Original request (verbatim):\n${args}`
        : "Use handoff_start to open one bare independent foreground native Pi chat. Do not invent a task, permissions or Context attachment.",
      { expandPromptTemplates: false });
      return;
    },
  });
  pi.registerTool(defineTool({
    name: "handoff_start", label: "Start independent Pi handoff", executionMode: "sequential",
    description: "Open ONE fresh foreground native Pi chat. Defaults: caller cwd/space and native titles/model/thinking; optional space is an exact existing local ID/name. A task needs separate current permissions; Context requires a task. Private file plus one short send, never transcript argv. Launch-only: ready/observed is not complete file read, attachment or task acceptance. No automatic retry, replacement, TUI or no-focus route.",
    promptSnippet: "Open an explicitly requested independent native Pi chat with optional private task handoff",
    promptGuidelines: ["Use handoff_start only for explicitly requested independent foreground Pi chats, not ordinary delegation (use herdr's parent-owned Core/chat children). Supply self-contained task/scope/stop condition, separate current permissions and relevant existing Context refs, not transcript dumps or inherited approvals. Omit task/permissions/Context for bare launch; preserve explicit choices, ask on material ambiguity. Mechanical preflight belongs to handoff_start, not manual recipes. Report exact returned IDs and qualified delivery; never automatically relaunch/resend uncertain effects."],
    parameters, outputSchema,
    async execute(_id, params, signal, _update, ctx) {
      const result = await start(params, ctx, signal);
      return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }], details: result, structuredContent: result, isError: result.status !== "ready" };
    },
  }));
}
