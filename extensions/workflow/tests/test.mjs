// Real Pi loader, dispatcher, SessionManager and replacement lifecycle; only model transport is fake.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { randomUUID } from "node:crypto";
import { execFileSync } from "node:child_process";
import { mkdtemp, mkdir, readdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { parseWorkflowSnapshot, WORKFLOW_ENTRY } from "../state.ts";

// Keep paired with Pi Chat tests/host/workflow.test.ts.
{
  const decode = parseWorkflowSnapshot;
  const empty = { version: 1, sessionId: "session", revision: 0, workflow: null };
  const active = { ...empty, revision: 1, workflow: {
    v: 1, runId: "ec8558ba-2963-4601-a650-7aaaeb30185e", originSessionId: "session",
    kind: "plan", title: "Plan", stage: "scope", status: "running", summary: "",
    updatedAt: "2026-12-13T18:00:00.000Z", artifacts: [], children: [],
  } };
  for (const value of [empty, active]) assert.deepEqual(decode(value), value);
  for (const value of [{ ...active, version: 2 }, { ...active, extra: true }, { ...active, revision: -1 }])
    assert.throws(() => decode(value));
}

const packageRoot = process.env.PI_TEST_PACKAGE_ROOT ?? join(execFileSync("npm", ["root", "-g"], { encoding: "utf8" }).trim(), "@earendil-works/pi-coding-agent");
const { createJiti } = createRequire(join(packageRoot, "package.json"))("jiti");
const sdkResolve = createJiti(join(packageRoot, "package.json")).esmResolve;
const scratch = await mkdtemp(join(tmpdir(), "pi-workflow-test-"));
const oldEnv = { HOME: process.env.HOME, PI_CODING_AGENT_DIR: process.env.PI_CODING_AGENT_DIR, HERDR_CHAT_HOST: process.env.HERDR_CHAT_HOST, PI_SUBAGENT: process.env.PI_SUBAGENT };
const agentDir = join(scratch, "agent"), cwd = join(scratch, "cwd"), home = join(scratch, "home");
await Promise.all([agentDir, cwd, home].map(path => mkdir(path)));
process.env.HOME = home; process.env.PI_CODING_AGENT_DIR = agentDir; process.env.HERDR_CHAT_HOST = "1"; delete process.env.PI_SUBAGENT;
const sdk = await import(pathToFileURL(join(packageRoot, "dist/index.js")));
const { createAgentSessionServices, createAgentSessionFromServices, createAgentSessionRuntime } = await import(pathToFileURL(join(packageRoot, "dist/core/agent-session-runtime.js")));
const { createEventBus } = await import(pathToFileURL(join(packageRoot, "dist/core/event-bus.js")));
const { getCurrentSystemPrompt, getCurrentTools } = await import(sdkResolve("@earendil-works/pi-ai/utils/transcript"));
const requests = [];
const { AssistantMessageEventStream } = await import(sdkResolve("@earendil-works/pi-ai/utils/event-stream"));
const settingsManager = sdk.SettingsManager.inMemory({ cacheWarming: "off", compaction: { enabled: false }, retry: { enabled: false } });
const modelRuntime = await sdk.ModelRuntime.create({ authPath: join(agentDir, "auth.json"), modelsPath: null, modelsStorePath: join(agentDir, "models-store.json"), allowModelNetwork: false });
await modelRuntime.setRuntimeApiKey("anthropic", "synthetic-offline-key");
let nextInput, dispatchId = 0, modelCalls = 0, runtime;
const errors = [], changed = [];
let bus;
const servicesFactory = async options => {
  bus = createEventBus();
  const services = await createAgentSessionServices({ cwd: options.cwd, agentDir, settingsManager, modelRuntime, resourceLoaderOptions: {
    eventBus: bus, noExtensions: true, noSkills: true, noPromptTemplates: true, noThemes: true, noContextFiles: true,
    additionalExtensionPaths: [join(import.meta.dirname, "../index.ts")],
  } });
  const result = await createAgentSessionFromServices({ services, sessionManager: options.sessionManager, sessionStartEvent: options.sessionStartEvent, model: modelRuntime.getModels("anthropic")[0], noTools: "builtin", customTools: [{
    name: "hide_workflow_fixture", label: "Hide workflow fixture", description: "Synthetic declaration-hiding boundary",
    defaultActive: false, parameters: { type: "object", properties: {} },
    prepareLoadout: () => ({ hiddenDeclarations: ["workflow"] }),
    async execute() { return { content: [{ type: "text", text: "Not invoked" }], details: undefined }; },
  }] });
  result.session.agent.streamFunction = (model, context) => {
    modelCalls++;
    requests.push({ prompt: getCurrentSystemPrompt(context.messages), tools: getCurrentTools(context.messages) });
    const stream = new AssistantMessageEventStream();
    const input = nextInput; nextInput = undefined;
    const message = { role: "assistant", content: input ? [{ type: "toolCall", id: `workflow-${++dispatchId}`, name: "workflow", arguments: input }] : [{ type: "text", text: "Synthetic local response" }], api: model.api, provider: model.provider, model: model.id, stopReason: input ? "toolUse" : "stop", timestamp: Date.now(), usage: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, totalTokens: 0, cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, total: 0 } } };
    stream.push({ type: "done", reason: message.stopReason, message }); stream.end();
    return stream;
  };
  return { ...result, services, diagnostics: services.diagnostics };
};
const bind = session => session.bindExtensions({ mode: "rpc", uiContext: { notify() {}, setStatus() {}, setWidget() {} }, onError: e => errors.push(e) });
const sm = () => runtime.session.sessionManager;
const entries = () => sm().getBranch().filter(e => e.type === "custom" && e.customType === WORKFLOW_ENTRY);
const nested = async (input, signal) => {
  if (!runtime.session.state.messages.some(m => m.role === "assistant")) {
    // External model-transport caller fixture for a fresh, still-empty session.
    // The SDK requires an assistant caller for nested execution; do not fake persistence.
    const model = modelRuntime.getModels("anthropic")[0];
    runtime.session.agent.state.messages.push({ role: "assistant", content: [{ type: "text", text: "Synthetic nested caller" }], api: model.api, provider: model.provider, model: model.id, stopReason: "stop", timestamp: Date.now(), usage: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, totalTokens: 0, cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, total: 0 } } });
  }
  const outcome = await runtime.session.extensionRunner.createToolContext("synthetic-workflow-caller", signal).executeTool("workflow", input, { signal });
  return { ...outcome.result, isError: outcome.isError };
};
const call = async input => {
  nextInput = input;
  await runtime.session.prompt("Synthetic workflow scenario");
  const response = runtime.session.state.messages.findLast(m => m.role === "toolResult" && m.toolName === "workflow");
  assert.equal(response.toolCallId, `workflow-${dispatchId}`);
  if (response.isError) throw new Error(JSON.stringify(response));
  assert.equal(response.details, undefined, "No authoritative details store");
  // SDK transcript messages intentionally omit structuredContent (programmatic-only).
  // The real model must receive the compact snapshot in content, not just a status sentence.
  const text = response.content.filter(c => c.type === "text").map(c => c.text).join("\n");
  return parseWorkflowSnapshot(JSON.parse(text.slice(text.indexOf("\n") + 1)));
};
const read = async () => {
  const response = await nested({ action: "read" });
  assert.notEqual(response.isError, true, JSON.stringify(response));
  return parseWorkflowSnapshot(response.structuredContent);
};
const listen = () => {
  // Use SDK service's actual bus, not a replacement runtime or event implementation.
  assert.ok(bus, "SDK services expose the real extension event bus");
  bus.on("pi.workflow.native.changed.v1", event => changed.push(event));
};
try {
  const manager = sdk.SessionManager.create(cwd, join(scratch, "sessions"), { id: "workflow.owner-1" });
  runtime = await createAgentSessionRuntime(servicesFactory, { cwd, agentDir, sessionManager: manager });
  runtime.setRebindSession(bind); await bind(runtime.session); listen();
  assert.equal(runtime.session.getToolDefinition("workflow").executionMode, "sequential");
  const parameters = runtime.session.getToolDefinition("workflow").parameters;
  assert.equal(parameters.type, "object", "Provider adapters require object-root parameters, not a root union");
  assert.deepEqual(parameters.required, ["action"]);
  for (const field of ["action", "kind", "title", "runId", "stage", "status", "summary", "artifacts", "children"]) assert.ok(parameters.properties[field], `Model-facing schema exposes ${field}`);
  assert.equal((await call({ action: "read" })).workflow, null);
  const initialId = sm().getSessionId();
  let view = await call({ action: "start", kind: "plan", title: "Branch-correct plan" });
  const runId = view.workflow.runId;
  assert.equal(view.workflow.stage, "scope");
  view = await call({ action: "update", runId, stage: "investigate", children: [{ terminalId: "remote/t7", label: "Investigator", report: { kind: "file", label: "Reported body", path: "/missing/report.md", sha256: "b".repeat(64) } }] });
  const checkpoint = entries().at(-1).id;
  assert.equal(view.workflow.children[0].historical, false);
  view = await call({ action: "update", runId, stage: "report", status: "completed", children: [{ terminalId: "t8", label: "Branch B only" }] });
  const beforeRewind = view.revision;
  await runtime.session.navigateTree(checkpoint, { summarize: false });
  view = await read();
  assert.equal(view.workflow.stage, "investigate"); assert.equal(view.workflow.status, "running");
  assert.deepEqual(view.workflow.children.map(c => c.terminalId), ["remote/t7"]);
  assert.ok(view.revision > beforeRewind, "Tree rewind advances notifications instead of restoring an old counter");
  assert.ok(changed.at(-1).revision > beforeRewind);

  // Malformed/unknown historical entries are ignored, never rewritten.
  const validCount = entries().length;
  sm().appendCustomEntry(WORKFLOW_ENTRY, { v: 99, execute: "must remain inert" });
  sm().appendCustomEntry(WORKFLOW_ENTRY, { v: 1, kind: "plan" });
  await runtime.session.extensionRunner.emit({ type: "session_tree", oldLeafId: checkpoint, newLeafId: sm().getLeafId() });
  assert.equal((await read()).workflow.runId, runId);
  assert.equal(entries().length, validCount + 2);
  const file = sm().getSessionFile();
  const forkPoint = sm().getLeafId();
  const callsBeforeReplay = modelCalls;
  const oldContext = runtime.session.extensionRunner.createToolContext("stale-caller", undefined);
  const oldTool = runtime.session.getToolDefinition("workflow");
  await runtime.fork(forkPoint, { position: "at" });
  view = await read();
  assert.notEqual(view.sessionId, initialId);
  assert.equal(view.workflow.originSessionId, initialId);
  assert.equal(view.workflow.children[0].historical, true);
  const forkId = view.sessionId;
  view = await call({ action: "update", runId, summary: "Inherited progress", children: [{ terminalId: "remote/t7", label: "Still inherited", assessment: "accepted" }, { terminalId: "t9", label: "New reference" }] });
  assert.equal(view.workflow.children[0].originSessionId, initialId);
  assert.equal(view.workflow.children[0].historical, true);
  assert.equal(view.workflow.children[1].originSessionId, forkId);
  assert.equal(view.workflow.children[1].historical, false);
  const forkFile = sm().getSessionFile();
  await assert.rejects(oldTool.execute("stale", { action: "start", kind: "review", title: "Wrong runtime" }, undefined, undefined, oldContext), /stale|current|changed|active/i);
  await runtime.switchSession(file);
  assert.equal((await read()).workflow.summary, "");
  assert.equal((await read()).workflow.children.length, 1);
  await runtime.switchSession(forkFile);
  assert.equal((await read()).workflow.children[0].historical, true);
  assert.equal((await read()).workflow.children[1].historical, false);
  assert.equal(modelCalls, callsBeforeReplay + 2, "Fork/resume/read/replay make no model calls; only the explicit update turn does");

  // Rejection before append, through the actual SDK nested dispatcher.
  const before = entries().length;
  for (const input of [
    { action: "read", extra: true },
    { action: "start", kind: "review", title: "Bad", stage: "implement" },
    { action: "start", kind: "research", title: "No implementation stage", stage: "implement" },
    { action: "start", kind: "plan", title: "bad\u001btitle" },
    { action: "update", runId: randomUUID(), summary: "Unknown run" },
    { action: "update", runId, originSessionId: forkId },
    { action: "update", runId, children: [{ terminalId: "t9", label: "Reset origin", originSessionId: forkId }] },
    { action: "update", runId, artifacts: [{ kind: "file", label: "Relative", path: "relative.md" }] },
    { action: "update", runId, artifacts: [{ kind: "url", label: "Credentials", url: "https://user:secret@example.com/" }] },
    { action: "update", runId, artifacts: Array.from({ length: 8 }, () => ({ kind: "file", label: "界".repeat(120), path: "/" + "界".repeat(1999), sha256: "a".repeat(64) })) },
    { action: "update", runId, children: Array.from({ length: 8 }, (_, i) => ({ terminalId: `extra-${i}`, label: "Would exceed cumulative bound" })) },
  ]) assert.equal((await nested(input)).isError, true, JSON.stringify(input).slice(0, 180));
  const controller = new AbortController(); controller.abort();
  assert.equal((await nested({ action: "start", kind: "plan", title: "Aborted" }, controller.signal)).isError, true);
  await assert.rejects(runtime.session.getToolDefinition("workflow").execute("abort-at-owner", { action: "update", runId, summary: "Must not append" }, controller.signal, undefined, runtime.session.extensionRunner.createToolContext("abort-at-owner", controller.signal)), /abort/i);
  assert.equal(entries().length, before, "Invalid, aborted and stale calls append nothing");

  // Notification failure is after commit, not a false rollback.
  const off = bus.on("pi.workflow.native.changed.v1", () => { throw new Error("Synthetic observer failure"); });
  const committed = await nested({ action: "update", runId, status: "blocked" });
  assert.notEqual(committed.isError, true); assert.equal(entries().at(-1).data.status, "blocked"); off();

  const generation = randomUUID();
  const native = (action, input = {}, overrides = {}) => {
    let result;
    const id = randomUUID();
    const off = bus.on("pi.workflow.native.reply.v1", r => { if (r.id === id) result = r; });
    bus.emit("pi.workflow.native.request.v1", { v: 1, id, sessionId: sm().getSessionId(), generation, domain: "workflow", action, input, ...overrides }); off();
    return result;
  };
  // servicesFactory replaced the bus on resume; lifecycle uses the replacement owner's bus.
  assert.deepEqual(native("describe").result, { version: 1, actions: ["describe", "snapshot"] });
  assert.equal(native("snapshot").result.workflow.status, "blocked");
  assert.equal(native("snapshot", { runId }).error.code, "invalid_request");
  for (const input of [null, [], "invalid"]) assert.equal(native("snapshot", input).error.code, "invalid_request");
  process.env.PI_SUBAGENT = "1";
  assert.equal(native("snapshot").error.code, "unavailable");
  delete process.env.PI_SUBAGENT;
  assert.equal(native("update").error.code, "invalid_request");
  assert.equal(native("snapshot", {}, { generation: randomUUID() }).error.code, "stale_session");
  assert.equal(native("snapshot", {}, { sessionId: initialId }).error.code, "stale_session");
  const saved = parseWorkflowSnapshot(native("snapshot").result);
  assert.throws(() => parseWorkflowSnapshot({ ...saved, extra: true }));
  assert.throws(() => parseWorkflowSnapshot({ ...saved, revision: -1 }));
  assert.throws(() => parseWorkflowSnapshot({ ...saved, workflow: { ...saved.workflow, children: saved.workflow.children.map(c => ({ ...c, historical: !c.historical })) } }));
  const copy = parseWorkflowSnapshot(saved); copy.workflow.children[0].label = "Copy only";
  assert.notEqual(saved.workflow.children[0].label, "Copy only");
  const beforeNative = entries().length;
  for (let i = 0; i < 3; i++) native("snapshot");
  assert.equal(entries().length, beforeNative);
  const filesBefore = await readdir(agentDir);
  const bytesBefore = await Promise.all(filesBefore.map(name => readFile(join(agentDir, name))));
  const replayCalls = modelCalls;
  await runtime.newSession();
  assert.equal((await read()).workflow, null);
  await runtime.switchSession(forkFile);
  assert.equal((await read()).workflow.status, "blocked");
  assert.equal(modelCalls, replayCalls);
  assert.deepEqual(await readdir(agentDir), filesBefore);
  assert.deepEqual(await Promise.all(filesBefore.map(name => readFile(join(agentDir, name)))), bytesBefore, "Replay has no external workflow store");
  const priorEntries = entries().length;
  const replacement = await nested({ action: "start", kind: "research", title: "New research presentation, retained history" });
  assert.equal(replacement.isError, false);
  const latest = parseWorkflowSnapshot(replacement.structuredContent);
  assert.notEqual(latest.workflow.runId, runId);
  assert.equal(latest.workflow.originSessionId, forkId);
  assert.deepEqual(latest.workflow.children, []);
  assert.equal(entries().length, priorEntries + 1, "Starting replaces presentation, never deletes history");
  assert.equal(latest.workflow.kind, "research");
  assert.equal(latest.workflow.stage, "scope");
  await call({ action: "update", runId: latest.workflow.runId, stage: "investigate" });
  const research = await call({ action: "update", runId: latest.workflow.runId, stage: "report", status: "completed",
    artifacts: [{ kind: "file", label: "Sourced findings", path: "/synthetic/findings.md" }] });
  assert.equal(research.workflow.kind, "research");
  const researchFile = sm().getSessionFile();
  await runtime.newSession();
  await runtime.switchSession(researchFile);
  assert.equal((await read()).workflow.kind, "research");
  assert.equal((await read()).workflow.status, "completed");
  assert.equal((await read()).workflow.artifacts[0].path, "/synthetic/findings.md");

  // Inspect the real SDK's request transcript after default-system-prompt composition.
  // Fake transport supplies no selection/adherence evidence or provider conversion proof.
  const guidelines = runtime.session.getToolDefinition("workflow").promptGuidelines;
  assert.ok(guidelines.length > 0);
  await runtime.session.prompt("Synthetic instruction delivery, no tool call");
  for (const rule of guidelines) assert.ok(requests.at(-1).prompt.includes(rule), "Active workflow guidance reaches model-facing default prompt");
  assert.ok(requests.at(-1).tools.some(t => t.name === "workflow"));
  runtime.session.setActiveToolsByName(["workflow", "hide_workflow_fixture"]);
  await runtime.session.prompt("Synthetic hidden declaration, no tool call");
  for (const rule of guidelines) assert.ok(!requests.at(-1).prompt.includes(rule), "Hidden workflow guidance must leave the default prompt");
  assert.ok(!requests.at(-1).tools.some(t => t.name === "workflow"));
  runtime.session.setActiveToolsByName([]);
  await runtime.session.prompt("Synthetic inactive tool, no tool call");
  for (const rule of guidelines) assert.ok(!requests.at(-1).prompt.includes(rule), "Inactive workflow guidance must leave the default prompt");
  assert.deepEqual(errors, []);
  console.log("PASS workflow: real SDK branch rewind, fork/resume/new, Research persistence, provenance, bounds, rejection, read-only native correlation, inert replay and active/hidden/inactive model-facing prompt guidance");
} finally {
  await runtime?.dispose();
  for (const [key, value] of Object.entries(oldEnv)) if (value === undefined) delete process.env[key]; else process.env[key] = value;
  await rm(scratch, { recursive: true, force: true });
}
