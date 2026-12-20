import type { ExtensionAPI, ExtensionContext } from "@earendil-works/pi-coding-agent";
import { closed, line, uuid, type WorkflowSnapshot } from "./state.ts";

type Request = { v: 1; id: string; sessionId: string; generation: string; domain: "workflow"; action: string; input: unknown };
function identity(value: unknown): Request {
  const r = closed(value, ["v", "id", "sessionId", "generation", "domain", "action", "input"]);
  if (r.v !== 1 || r.domain !== "workflow" || !uuid(r.id) || !uuid(r.generation)) throw new Error("Invalid workflow request");
  line(r.sessionId, 128);
  line(r.action, 32);
  return r as Request;
}
// Read-only owner. Correlation is bound once per runtime and reset only by lifecycle.
export function registerNative(pi: ExtensionAPI, current: () => { ctx: ExtensionContext; snapshot: WorkflowSnapshot } | undefined) {
  let generation: string | undefined;
  pi.on("session_start", () => { generation = undefined; });
  pi.on("session_shutdown", () => { generation = undefined; });
  pi.events.on("pi.workflow.native.request.v1", (value: unknown) => {
    let r: Request;
    try { r = identity(value); } catch { return; }
    const { input: _input, ...correlation } = r;
    const reply = (result?: unknown, code?: string) => {
      const response = code
        ? { ...correlation, kind: "reply", ok: false, error: { code, message: "Workflow native read unavailable or invalid" } }
        : { ...correlation, kind: "reply", ok: true, result };
      try { pi.events.emit("pi.workflow.native.reply.v1", response); } catch { /* Read delivery cannot mutate workflow state. */ }
    };
    const bound = current();
    if (!bound || bound.ctx.mode !== "rpc" || process.env.HERDR_CHAT_HOST !== "1" || process.env.PI_SUBAGENT === "1") { reply(undefined, "unavailable"); return; }
    if (bound.snapshot.sessionId !== r.sessionId || bound.ctx.sessionManager.getSessionId() !== r.sessionId || (generation && generation !== r.generation)) { reply(undefined, "stale_session"); return; }
    try { closed(r.input, []); } catch { reply(undefined, "invalid_request"); return; }
    if (r.action !== "describe" && r.action !== "snapshot") { reply(undefined, "invalid_request"); return; }
    generation = r.generation;
    reply(r.action === "describe" ? { version: 1, actions: ["describe", "snapshot"] } : bound.snapshot);
  });
}
