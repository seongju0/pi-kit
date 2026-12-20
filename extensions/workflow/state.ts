// Pure shared trust-boundary schema. No Pi runtime, filesystem or host dependencies.
export const WORKFLOW_ENTRY = "herdr-workflow-v1";
export const stages = {
  research: ["scope", "investigate", "report"],
  plan: ["scope", "investigate", "specify", "report"],
  deliver: ["scope", "plan", "implement", "review", "remediate", "publish", "report"],
  review: ["scope", "inspect", "report"],
} as const;
export type WorkflowKind = keyof typeof stages;
export type WorkflowStatus = "running" | "blocked" | "completed" | "cancelled";
export type Artifact =
  | { kind: "file"; label: string; path: string; sha256?: string }
  | { kind: "context"; label: string; projectId: string; artifactId: string; version: string }
  | { kind: "url"; label: string; url: string; revision?: string };
export type ChildInput = { terminalId: string; label: string; report?: Artifact; assessment?: "unreviewed" | "accepted" | "rejected"; note?: string };
export type WorkflowChild = ChildInput & { originSessionId: string };
export type WorkflowRecord = {
  v: 1; runId: string; originSessionId: string; kind: WorkflowKind; title: string;
  stage: string; status: WorkflowStatus; summary: string; updatedAt: string;
  artifacts: Artifact[]; children: WorkflowChild[];
};
export type WorkflowSnapshot = {
  version: 1; sessionId: string; revision: number;
  workflow: (Omit<WorkflowRecord, "children"> & { children: (WorkflowChild & { historical: boolean })[] }) | null;
};
export type WorkflowInput = { action: "read" }
  | { action: "start"; kind: WorkflowKind; title: string; stage?: string; summary?: string }
  | { action: "update"; runId: string; stage?: string; status?: WorkflowStatus; summary?: string; artifacts?: Artifact[]; children?: ChildInput[] };
const controls = /[\u0000-\u001f\u007f-\u009f]/;
const textControls = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f]/;
export const uuid = (value: unknown): value is string => typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
function fail(): never { throw new Error("Invalid workflow fields or size bounds"); }
export function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value) || ![Object.prototype, null].includes(Object.getPrototypeOf(value))) fail();
  return value as Record<string, unknown>;
}
export function closed(value: unknown, required: readonly string[], optional: readonly string[] = []): Record<string, unknown> {
  const r = object(value);
  if (required.some(key => !Object.hasOwn(r, key)) || Object.keys(r).some(key => !required.includes(key) && !optional.includes(key))) fail();
  return r;
}
export function line(value: unknown, max: number, empty = false): string {
  if (typeof value !== "string" || (!empty && !value.length) || value.length > max || controls.test(value)) fail();
  return value;
}
function prose(value: unknown, max: number): string {
  if (typeof value !== "string" || value.length > max || textControls.test(value)) fail();
  return value;
}
export function budget(value: unknown, max: number): void {
  if (new TextEncoder().encode(JSON.stringify(value)).length > max) fail();
}
function oneOf<const T extends string>(value: unknown, choices: readonly T[]): T {
  if (typeof value !== "string" || !choices.includes(value as T)) fail();
  return value as T;
}
function id(value: unknown): string { if (!uuid(value)) fail(); return value; }
function list<T>(value: unknown, parse: (v: unknown) => T): T[] {
  if (!Array.isArray(value) || value.length > 8) fail();
  return value.map(parse);
}
export function parseArtifact(value: unknown): Artifact {
  const r = object(value);
  const label = line(r.label, 120);
  if (r.kind === "file") {
    closed(r, ["kind", "label", "path"], ["sha256"]);
    const path = line(r.path, 2000);
    if (!/^(\/|[A-Za-z]:[\\/]|\\\\)/.test(path)) fail();
    const result: Artifact = { kind: "file", label, path };
    if (Object.hasOwn(r, "sha256")) {
      if (typeof r.sha256 !== "string" || !/^[a-f0-9]{64}$/i.test(r.sha256)) fail();
      result.sha256 = r.sha256;
    }
    return result;
  }
  if (r.kind === "context") {
    closed(r, ["kind", "label", "projectId", "artifactId", "version"]);
    return { kind: "context", label, projectId: id(r.projectId), artifactId: id(r.artifactId), version: line(r.version, 2000) };
  }
  if (r.kind === "url") {
    closed(r, ["kind", "label", "url"], ["revision"]);
    const url = line(r.url, 2000);
    let parsed: URL;
    try { parsed = new URL(url); } catch { fail(); }
    if (!["http:", "https:"].includes(parsed.protocol) || parsed.username || parsed.password) fail();
    const result: Artifact = { kind: "url", label, url };
    if (Object.hasOwn(r, "revision")) result.revision = line(r.revision, 2000);
    return result;
  }
  return fail();
}
function child(value: unknown, persisted: boolean, native: boolean): WorkflowChild | ChildInput {
  const r = closed(value, ["terminalId", "label", ...(persisted ? ["originSessionId"] : []), ...(native ? ["historical"] : [])], ["report", "assessment", "note"]);
  const result: ChildInput = { terminalId: line(r.terminalId, 128), label: line(r.label, 120) };
  if (Object.hasOwn(r, "report")) result.report = parseArtifact(r.report);
  if (Object.hasOwn(r, "assessment")) result.assessment = oneOf(r.assessment, ["unreviewed", "accepted", "rejected"]);
  if (Object.hasOwn(r, "note")) result.note = prose(r.note, 1000);
  return persisted ? { ...result, originSessionId: line(r.originSessionId, 128) } : result;
}
function uniqueChildren<T extends ChildInput>(children: T[]): T[] {
  if (new Set(children.map(c => c.terminalId)).size !== children.length) fail();
  return children;
}
export function parseWorkflowRecord(value: unknown): WorkflowRecord {
  budget(value, 32 * 1024);
  const r = closed(value, ["v", "runId", "originSessionId", "kind", "title", "stage", "status", "summary", "updatedAt", "artifacts", "children"]);
  if (r.v !== 1) fail();
  const kind = oneOf(r.kind, ["research", "plan", "deliver", "review"]);
  const updatedAt = line(r.updatedAt, 64);
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(updatedAt) || !Number.isFinite(Date.parse(updatedAt))) fail();
  return {
    v: 1, runId: id(r.runId), originSessionId: line(r.originSessionId, 128), kind,
    title: line(r.title, 300), stage: oneOf(r.stage, stages[kind]),
    status: oneOf(r.status, ["running", "blocked", "completed", "cancelled"]),
    summary: prose(r.summary, 2000), updatedAt, artifacts: list(r.artifacts, parseArtifact),
    children: uniqueChildren(list(r.children, value => child(value, true, false) as WorkflowChild)),
  };
}
export function snapshot(sessionId: string, revision: number, record: WorkflowRecord | null): WorkflowSnapshot {
  return { version: 1, sessionId, revision, workflow: record ? { ...record, children: record.children.map(c => ({ ...c, historical: c.originSessionId !== sessionId })) } : null };
}
export function parseWorkflowSnapshot(value: unknown): WorkflowSnapshot {
  budget(value, 34 * 1024);
  const r = closed(value, ["version", "sessionId", "revision", "workflow"]);
  if (r.version !== 1 || !Number.isSafeInteger(r.revision) || (r.revision as number) < 0) fail();
  const sessionId = line(r.sessionId, 128);
  if (r.workflow === null) return snapshot(sessionId, r.revision as number, null);
  const w = object(r.workflow);
  const children = list(w.children, value => {
    const c = object(value);
    const parsed = child(value, true, true) as WorkflowChild;
    if (typeof c.historical !== "boolean" || c.historical !== (parsed.originSessionId !== sessionId)) fail();
    return parsed;
  });
  const record = parseWorkflowRecord({ ...w, children });
  return snapshot(sessionId, r.revision as number, record);
}
export function parseWorkflowInput(value: unknown): WorkflowInput {
  budget(value, 32 * 1024);
  const r = object(value);
  if (r.action === "read") { closed(r, ["action"]); return { action: "read" }; }
  if (r.action === "start") {
    closed(r, ["action", "kind", "title"], ["stage", "summary"]);
    const kind = oneOf(r.kind, ["research", "plan", "deliver", "review"]);
    const result: WorkflowInput = { action: "start", kind, title: line(r.title, 300) };
    if (Object.hasOwn(r, "stage")) result.stage = oneOf(r.stage, stages[kind]);
    if (Object.hasOwn(r, "summary")) result.summary = prose(r.summary, 2000);
    return result;
  }
  if (r.action === "update") {
    closed(r, ["action", "runId"], ["stage", "status", "summary", "artifacts", "children"]);
    const result: Extract<WorkflowInput, { action: "update" }> = { action: "update", runId: id(r.runId) };
    if (Object.hasOwn(r, "stage")) result.stage = line(r.stage, 32);
    if (Object.hasOwn(r, "status")) result.status = oneOf(r.status, ["running", "blocked", "completed", "cancelled"]);
    if (Object.hasOwn(r, "summary")) result.summary = prose(r.summary, 2000);
    if (Object.hasOwn(r, "artifacts")) result.artifacts = list(r.artifacts, parseArtifact);
    if (Object.hasOwn(r, "children")) result.children = uniqueChildren(list(r.children, value => child(value, false, false)));
    return result;
  }
  return fail();
}
export function updatedRecord(current: WorkflowRecord, input: Extract<WorkflowInput, { action: "update" }>, sessionId: string, updatedAt: string): WorkflowRecord {
  if (input.runId !== current.runId) throw new Error("Workflow runId does not match the active branch");
  const children = current.children.map(c => ({ ...c }));
  for (const incoming of input.children ?? []) {
    const index = children.findIndex(c => c.terminalId === incoming.terminalId);
    if (index < 0) children.push({ ...incoming, originSessionId: sessionId });
    else children[index] = { ...children[index], ...incoming, originSessionId: children[index]!.originSessionId };
  }
  const { action: _action, runId: _runId, children: _children, ...patch } = input;
  return parseWorkflowRecord({ ...current, ...patch, updatedAt, children });
}
