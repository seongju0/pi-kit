import { randomUUID } from "node:crypto";
import type { ExtensionAPI, ExtensionContext } from "@earendil-works/pi-coding-agent";
import { Type } from "typebox";
import { registerNative } from "./native.ts";
import { WORKFLOW_ENTRY, parseWorkflowInput, parseWorkflowRecord, parseWorkflowSnapshot, snapshot, stages, updatedRecord, type WorkflowRecord, type WorkflowSnapshot } from "./state.ts";

const choices = (values: readonly string[]) => Type.Union(values.map(value => Type.Literal(value)));
const string = (maxLength: number) => Type.String({ minLength: 1, maxLength });
const optional = Type.Optional;
const object = (properties: Parameters<typeof Type.Object>[0]) => Type.Object(properties, { additionalProperties: false });
const artifact = Type.Union([
  object({ kind: Type.Literal("file"), label: string(120), path: string(2000), sha256: optional(Type.String({ pattern: "^[a-fA-F0-9]{64}$" })) }),
  object({ kind: Type.Literal("context"), label: string(120), projectId: string(36), artifactId: string(36), version: string(2000) }),
  object({ kind: Type.Literal("url"), label: string(120), url: string(2000), revision: optional(string(2000)) }),
]);
const childFields = { terminalId: string(128), label: string(120), report: optional(artifact), assessment: optional(choices(["unreviewed", "accepted", "rejected"])), note: optional(Type.String({ maxLength: 1000 })) };
const outputSchema = object({
  version: Type.Literal(1), sessionId: string(128), revision: Type.Integer({ minimum: 0 }),
  workflow: Type.Union([Type.Null(), object({
    v: Type.Literal(1), runId: string(36), originSessionId: string(128), kind: choices(Object.keys(stages)), title: string(300),
    stage: string(32), status: choices(["running", "blocked", "completed", "cancelled"]), summary: Type.String({ maxLength: 2000 }), updatedAt: string(64),
    artifacts: Type.Array(artifact, { maxItems: 8 }),
    children: Type.Array(object({ ...childFields, originSessionId: string(128), historical: Type.Boolean() }), { maxItems: 8 }),
  })]),
});
// Pi's provider adapters need an object root to expose fields to the model.
// parseWorkflowInput retains the closed, action-specific requirements below.
const parameters = object({
  action: choices(["read", "start", "update"]),
  kind: optional(choices(Object.keys(stages))), title: optional(string(300)), runId: optional(string(36)),
  stage: optional(string(32)), status: optional(choices(["running", "blocked", "completed", "cancelled"])),
  summary: optional(Type.String({ maxLength: 2000 })), artifacts: optional(Type.Array(artifact, { maxItems: 8 })),
  children: optional(Type.Array(object(childFields), { maxItems: 8 })),
});

export default function workflowExtension(pi: ExtensionAPI) {
  let context: ExtensionContext | undefined;
  let record: WorkflowRecord | null = null;
  let view: WorkflowSnapshot | undefined;
  let revision = 0; // Notification sequence, never rewound with persisted run history.
  let epoch = 0;

  function reconstruct(ctx: ExtensionContext) {
    context = ctx;
    record = null;
    for (const entry of ctx.sessionManager.getBranch()) {
      if (entry.type !== "custom" || entry.customType !== WORKFLOW_ENTRY) continue;
      try { record = parseWorkflowRecord(entry.data); } catch { /* Unknown or malformed history is inert. */ }
    }
    view = parseWorkflowSnapshot(snapshot(ctx.sessionManager.getSessionId(), ++revision, record));
    try { pi.events.emit("pi.workflow.native.changed.v1", { v: 1, sessionId: view.sessionId, domain: "workflow", revision }); } catch { /* An observer failure does not undo appendEntry. */ }
  }
  pi.on("session_start", (_event, ctx) => { epoch++; reconstruct(ctx); });
  pi.on("session_tree", (_event, ctx) => { epoch++; reconstruct(ctx); });
  pi.on("session_shutdown", () => { epoch++; context = undefined; record = null; view = undefined; });
  registerNative(pi, () => context && view ? { ctx: context, snapshot: parseWorkflowSnapshot(view) } : undefined);

  pi.registerTool({
    name: "workflow", label: "Workflow", parameters, outputSchema,
    description: "Read/start/update the latest reported Research, Plan, Deliver or Review workflow on the active session branch. Metadata only: at most 8 artifact references and 8 child references, 32 KiB record. Read after resume/tree for the current snapshot. Child assessments and artifact hashes are reported, not verified or approval. No launch, send, stop, fetch or execution authority. Start replaces the current presentation; update requires its runId. Artifacts replace the list; children are keyed upserts preserving their original session provenance.",
    promptSnippet: "Track bounded reported methodology progress and artifact references; not execution or approval.",
    promptGuidelines: [
      "Use workflow for substantive methodology work: select and read the task-matched discovered research, plan, review or deliver skill without waiting for its name or a panel click. Ordinary answers and small lookups need no workflow ceremony.",
      "With workflow, research stops at sourced findings; plan settles an approach without implementing; review is read-only, not fixes. Explicit deliver requests retain only that skill's documented scoped implementation/review/draft-PR authority; 'fix this' is implementation, not permission to push or open a PR.",
      "Use workflow after reading the selected skill and its shared engineering/workflow-progress.md guide: read the current snapshot, then start or update bounded reported progress at meaningful transitions and the final outcome. Skills own methodology; workflow metadata is not approval or verified success. Do not force a pipeline, delegation or a next stage.",
    ],
    executionMode: "sequential",
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false, idempotentHint: false },
    async execute(_callId, params, signal, _onUpdate, ctx) {
      const sessionId = ctx.sessionManager.getSessionId();
      const capturedEpoch = epoch;
      if (!context || !view || context.sessionManager.getSessionId() !== sessionId || view.sessionId !== sessionId) throw new Error("Workflow session is not current");
      const input = parseWorkflowInput(params);
      if (input.action !== "read") {
        const now = new Date().toISOString();
        const next = input.action === "start"
          ? parseWorkflowRecord({ v: 1, runId: randomUUID(), originSessionId: sessionId, kind: input.kind, title: input.title, stage: input.stage ?? "scope", status: "running", summary: input.summary ?? "", updatedAt: now, artifacts: [], children: [] })
          : record ? updatedRecord(record, input, sessionId, now) : (() => { throw new Error("No workflow on the active branch"); })();
        // All validation precedes the synchronous commit. No awaited work or side effects intervene.
        signal?.throwIfAborted();
        if (capturedEpoch !== epoch || !context || context.sessionManager.getSessionId() !== sessionId || ctx.sessionManager.getSessionId() !== sessionId) throw new Error("Workflow session changed");
        pi.appendEntry(WORKFLOW_ENTRY, next);
        reconstruct(ctx);
      }
      const result = parseWorkflowSnapshot(view);
      const text = result.workflow ? `${result.workflow.kind}: ${result.workflow.title} · ${result.workflow.stage} · reported ${result.workflow.status}` : "No workflow on the active branch";
      // Pi's structuredContent is programmatic-only, not part of the model transcript.
      // Include the bounded snapshot in content as well; neither result is a reconstruction source.
      return { content: [{ type: "text" as const, text: `${text}\n${JSON.stringify(result)}` }], details: undefined, structuredContent: result };
    },
  });
}
