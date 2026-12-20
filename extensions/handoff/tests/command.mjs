// Actual SDK command dispatch/message lifecycle, with only model transport and
// forbidden external effects substituted. This does not test model interpretation.
import assert from "node:assert/strict";
import childProcess, { execFileSync } from "node:child_process";
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import { createRequire, syncBuiltinESMExports } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { mock } from "node:test";
import { pathToFileURL } from "node:url";

const root = process.env.PI_TEST_PACKAGE_ROOT ?? join(execFileSync("npm", ["root", "-g"], { encoding: "utf8" }).trim(), "@earendil-works/pi-coding-agent");
const { createJiti } = createRequire(join(root, "package.json"))("jiti");
const sdkResolve = createJiti(join(root, "package.json")).esmResolve;
const scratch = await mkdtemp(join(tmpdir(), "handoff-command-"));
const previous = { ...process.env };
let session;
try {
  const home = join(scratch, "home"), agentDir = join(scratch, "agent");
  await mkdir(home); await mkdir(agentDir);
  for (const key of Object.keys(process.env)) delete process.env[key];
  Object.assign(process.env, { HOME: home, USERPROFILE: home, PI_CODING_AGENT_DIR: agentDir });
  const sdk = await import(pathToFileURL(join(root, "dist/index.js")));
  const { AssistantMessageEventStream } = await import(sdkResolve("@earendil-works/pi-ai/utils/event-stream"));
  const settingsManager = sdk.SettingsManager.inMemory({ cacheWarming: "off", compaction: { enabled: false }, retry: { enabled: false } });
  const modelRuntime = await sdk.ModelRuntime.create({ authPath: join(agentDir, "auth.json"), modelsPath: null,
    modelsStorePath: join(agentDir, "models-store.json"), allowModelNetwork: false, refreshOnCreate: false });
  await modelRuntime.setRuntimeApiKey("anthropic", "synthetic-offline-only");
  const model = modelRuntime.getModels("anthropic")[0]; assert.ok(model);
  const resourceLoader = new sdk.DefaultResourceLoader({ cwd: scratch, agentDir, settingsManager,
    noExtensions: true, noSkills: true, noPromptTemplates: true, noThemes: true, noContextFiles: true,
    additionalExtensionPaths: [join(import.meta.dirname, "../index.ts")] });
  await resourceLoader.reload(); assert.deepEqual(resourceLoader.getExtensions().errors, []);
  const effects = [], forbidden = name => () => { effects.push(name); throw new Error(`Forbidden external effect: ${name}`); };
  mock.method(childProcess.ChildProcess.prototype, "spawn", forbidden("spawn"));
  for (const name of ["spawnSync", "execSync", "execFileSync"]) mock.method(childProcess, name, forbidden(name));
  syncBuiltinESMExports(); mock.method(globalThis, "fetch", forbidden("fetch"));
  ({ session } = await sdk.createAgentSession({ cwd: scratch, agentDir, settingsManager, modelRuntime, model,
    thinkingLevel: "off", resourceLoader, sessionManager: sdk.SessionManager.inMemory(scratch), noTools: true }));
  const errors = [], notifications = [], requests = [], sends = [];
  await session.bindExtensions({ mode: "rpc", uiContext: { notify: (...args) => notifications.push(args) }, onError: error => errors.push(error) });
  const originalSend = session.sendUserMessage.bind(session);
  mock.method(session, "sendUserMessage", (...args) => { sends.push(args); return originalSend(...args); });
  let gate, entered;
  session.agent.streamFunction = (_model, context) => {
    requests.push(structuredClone(context));
    const stream = new AssistantMessageEventStream();
    const message = { role: "assistant", content: [{ type: "text", text: "Offline command response; no launch requested by fake model" }],
      api: model.api, provider: model.provider, model: model.id, timestamp: Date.now(), stopReason: "stop",
      usage: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, totalTokens: 0, cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, total: 0 } } };
    const finish = () => { stream.push({ type: "done", reason: "stop", message }); stream.end(); };
    if (gate) { entered.resolve(); gate.promise.then(finish); } else finish();
    return stream;
  };
  assert.ok(session.getActiveToolNames().includes("handoff_start"));
  assert.ok(!session.getActiveToolNames().includes("pi_session_start"));
  for (const args of ["", "   \t  ", "  Inspect the current plan only; no edits. Name it /skill:plan @verbatim.  \nKeep scope.  "]) {
    const before = requests.length, beforeSend = sends.length;
    await session.prompt(`/handoff ${args}`, { source: "rpc" });
    await session.waitForIdle();
    assert.equal(sends.length, beforeSend + 1, "One sendUserMessage, no recursive command dispatch");
    assert.deepEqual(sends.at(-1)[1], { expandPromptTemplates: false }, "No delivery mode or expansion");
    assert.equal(requests.length, before + 1, "One parent turn, not direct launch");
    const user = requests.at(-1).messages.findLast(message => message.role === "user");
    const text = typeof user.content === "string" ? user.content : user.content.map(block => block.text ?? "").join("");
    if (args.trim()) assert.ok(text.endsWith(`Original request (verbatim):\n${args}`));
    else { assert.match(text, /one bare independent/); assert.doesNotMatch(text, /Original request/); }
    assert.match(text, /handoff_start/);
  }
  const deferred = () => { let resolve; const promise = new Promise(done => { resolve = done; }); return { promise, resolve }; };
  gate = deferred(); entered = deferred();
  await session.prompt("/handoff Hold this synthetic model response", { source: "rpc" });
  await entered.promise; // command returned while its parent model turn is held
  const beforeBusy = sends.length, beforeRequests = requests.length;
  await session.prompt("/handoff must not interrupt", { source: "rpc" });
  assert.equal(sends.length, beforeBusy); assert.equal(requests.length, beforeRequests);
  assert.equal(session.pendingMessageCount, 0, "Busy rejection queues nothing");
  await session.followUp("Existing queued work");
  assert.ok(session.pendingMessageCount > 0);
  await session.prompt("/handoff must not join pending work", { source: "rpc" });
  assert.equal(sends.length, beforeBusy); assert.equal(session.pendingMessageCount, 1);
  assert.equal(notifications.length, 2); assert.ok(notifications.every(row => row[1] === "warning"));
  const release = gate; gate = undefined; release.resolve(); await session.waitForIdle();
  assert.equal(requests.length, beforeRequests + 1, "Only the preexisting follow-up runs");
  // A queue can outlive a run boundary; separately protect the pending-only
  // branch using the registered handler and real command text generation.
  const command = resourceLoader.getExtensions().extensions[0].commands.get("handoff");
  let pendingNotice = 0;
  await command.handler("pending-only", { isIdle: () => true, hasPendingMessages: () => true,
    ui: { notify: () => pendingNotice++ } });
  assert.equal(pendingNotice, 1); assert.equal(sends.length, beforeBusy);
  assert.deepEqual(errors, []); assert.deepEqual(effects, []);
  console.log("PASS: real SDK/native-RPC-mode command dispatch, whitespace bare/prose verbatim, one unexpanded parent-turn message, busy/pending rejection without interruption or extra queue; no provider/Core calls. Pending-only context is a focused handler fixture; fake model does not interpret or launch.");
} finally {
  session?.dispose(); mock.restoreAll(); syncBuiltinESMExports();
  for (const key of Object.keys(process.env)) delete process.env[key]; Object.assign(process.env, previous);
  await rm(scratch, { recursive: true, force: true });
}
