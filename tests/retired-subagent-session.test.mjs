// Real SDK restoration and copied-resource discovery; only the model transport
// and forbidden external effects are substituted. Not Core/provider acceptance.
import assert from "node:assert/strict";
import childProcess, { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { access, cp, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { createRequire, syncBuiltinESMExports } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { mock } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

const repo = dirname(dirname(fileURLToPath(import.meta.url)));
const root = process.env.PI_TEST_PACKAGE_ROOT ?? join(execFileSync("npm", ["root", "-g"], { encoding: "utf8" }).trim(), "@earendil-works/pi-coding-agent");
const { createJiti } = createRequire(join(root, "package.json"))("jiti");
const sdkResolve = createJiti(join(root, "package.json")).esmResolve;
const scratch = await mkdtemp(join(tmpdir(), "pi-retired-subagent-"));
const previousEnv = { ...process.env };
const home = join(scratch, "home"), agentDir = join(scratch, "agent"), cwd = join(scratch, "workspace");
let session;
try {
  await Promise.all([home, agentDir, cwd].map(path => mkdir(path)));
  // No inherited personal credentials, routing, MCP or manager guard. In
  // particular PI_SUBAGENT must not hide an accidentally retained manager.
  for (const key of Object.keys(process.env)) delete process.env[key];
  Object.assign(process.env, { HOME: home, USERPROFILE: home, PI_CODING_AGENT_DIR: agentDir, PI_NO_SLEEP: "0",
    ...(previousEnv.PATH ? { PATH: previousEnv.PATH } : {}),
    ...(previousEnv.SystemRoot ? { SystemRoot: previousEnv.SystemRoot } : {}) });
  await cp(join(repo, "extensions"), join(agentDir, "extensions"), { recursive: true });
  await cp(join(repo, "skills"), join(agentDir, "skills"), { recursive: true });
  const sdk = await import(pathToFileURL(join(root, "dist/index.js")));
  const { AssistantMessageEventStream } = await import(sdkResolve("@earendil-works/pi-ai/utils/event-stream"));
  const { getCurrentTools } = await import(sdkResolve("@earendil-works/pi-ai"));
  const settingsManager = sdk.SettingsManager.inMemory({ cacheWarming: "off", compaction: { enabled: false }, retry: { enabled: false } });
  const delegation = await readFile(join(agentDir, "skills/herdr/references/delegation.md"), "utf8");
  assert.match(delegation, /Delegated report:/);
  assert.match(delegation, /installed-by: herdr-chat/);
  const deliver = await readFile(join(agentDir, "skills/deliver/SKILL.md"), "utf8");
  assert.match(deliver, /An explicit user model\/reviewer override wins for the requested stage/);
  assert.match(deliver, /plan\/references\/collaboration\.md#pi-planning-model-and-launch/);
  assert.doesNotMatch(deliver, /\| Plan, when needed \| `openai\//);
  const plan = await readFile(join(agentDir, "skills/plan/SKILL.md"), "utf8");
  const planningCollaboration = await readFile(join(agentDir, "skills/plan/references/collaboration.md"), "utf8");
  assert.match(plan, /This skill owns planning collaboration and planning-child model defaults/);
  assert.match(plan, /references\/collaboration\.md/);
  assert.match(planningCollaboration, /`openai-codex\/gpt-6\.3-astra`/);
  assert.match(planningCollaboration, /Keep the same child for follow-up exchanges within this planning assignment/);
  assert.match(planningCollaboration, /A delegated planner is a leaf/);
  assert.match(planningCollaboration, /No thinking level is prescribed/);
  assert.match(planningCollaboration, /The parent reads the complete result, independently verifies consequential claims/);
  assert.match(deliver, /\| Implement and remediation \| `openai-codex\/gpt-6\.1-sol` \|/);
  assert.match(deliver, /review\/references\/orchestration\.md#pi-reviewer-models-and-launch/);
  assert.doesNotMatch(deliver, /anthropic\/claude-opus-5-5|AGY by default in Pi/);
  assert.match(deliver, /Explicitly assign the coordinator role and permission for at most four sequential specialist leaves/);
  assert.match(deliver, /observe and explicitly pass the parent's current physical model/);
  const review = await readFile(join(agentDir, "skills/review/SKILL.md"), "utf8");
  const reviewOrchestration = await readFile(join(agentDir, "skills/review/references/orchestration.md"), "utf8");
  const peerReview = await readFile(join(agentDir, "skills/peer-review/SKILL.md"), "utf8");
  assert.match(review, /This skill owns review orchestration and reviewer-model defaults/);
  assert.match(review, /Leaves never launch agents/);
  assert.match(peerReview, /review\/references\/orchestration\.md/);
  assert.match(reviewOrchestration, /\| Delegated review coordinator or single full-review child \| `anthropic\/claude-opus-5-5` \|/);
  assert.match(reviewOrchestration, /\| Specialist pass or focused re-review child \| `anthropic\/claude-opus-5-5` \|/);
  assert.match(reviewOrchestration, /These defaults apply to Pi reviewer children in direct, peer and delivery review/);
  assert.match(reviewOrchestration, /A direct review or peer-review request includes the bounded read-only specialist delegation/);
  assert.match(reviewOrchestration, /\[AGY review\]\(\.\.\/\.\.\/agy-review\/SKILL\.md\)/);
  assert.match(reviewOrchestration, /Focused re-review retains the selected route\/model/);
  assert.match(reviewOrchestration, /No thinking level is prescribed/);
  for (const guidance of [deliver, delegation]) {
    assert.match(guidance, /missing `HC_TERMINAL_ID`, Core, template or launcher blocks delegated (?:Pi )?stages, including plain Pi outside Herdr/);
    assert.match(guidance, /(?:fallback does not apply to Pi|fallback belongs to non-Pi harnesses only)/);
  }
  const agyReview = await readFile(join(agentDir, "skills/agy-review/SKILL.md"), "utf8");
  assert.match(agyReview, /references\/delegation\.md/);
  assert.match(agyReview, /references\/child-setup\.md/, "Main recipe delegates launch mechanics to child setup");
  assert.match(agyReview, /review\/references\/orchestration\.md/);
  assert.doesNotMatch(agyReview, /agy_review|first_message\.sent/);
  assert.match(agyReview, /all tool requests/i, "Review-child permission policy discloses its full scope");
  const agySetup = await readFile(join(agentDir, "skills/agy-review/references/child-setup.md"), "utf8");
  assert.match(agySetup, /--provider agy -- --dangerously-skip-permissions/, "All review children share the explicit provider-args launch");
  assert.match(delegation, /\[AGY reviews\]\([^)]*\) follow their reviewer-only direct-launch policy instead of this preset-task route/, "Generic preset guidance must not override the reviewer launch");
  const interactiveReview = await readFile(join(agentDir, "skills/agy-review/references/interactive-session.md"), "utf8");
  assert.match(interactiveReview, /Never pass `--dangerously-skip-permissions`/, "Interactive reviews do not inherit the Core-child policy");
  const modelRuntime = await sdk.ModelRuntime.create({ authPath: join(agentDir, "auth.json"), modelsPath: null,
    modelsStorePath: join(agentDir, "models-store.json"), allowModelNetwork: false, refreshOnCreate: false });
  await modelRuntime.setRuntimeApiKey("anthropic", "synthetic-offline-only");
  const model = modelRuntime.getModels("anthropic")[0];
  assert.ok(model, "Installed SDK supplies a static model for the fake boundary");
  const usage = { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, totalTokens: 0,
    cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, total: 0 } };
  const timestamp = 1733234400000;
  const assistant = content => ({ role: "assistant", content, api: model.api, provider: model.provider, model: model.id,
    usage, stopReason: "stop", timestamp });
  const supported = ["read", "bash", "edit", "write", "task", "orchestration", "handoff_start", "web_search"];

  // These effects are outside this offline scenario. Do not substitute history,
  // discovery, session projection or extension lifecycle decisions. The async
  // prototype trap also catches spawn functions captured by loaded extensions.
  const attempts = [];
  const forbidden = name => (...args) => { attempts.push(name); throw new Error(`Forbidden external effect: ${name}`); };
  for (const compacted of [false, true]) {
    // Each session owns fresh extension instances. Reusing a loaded loader after
    // dispose would reuse closures holding contexts from the invalidated runner.
    const resourceLoader = new sdk.DefaultResourceLoader({ cwd, agentDir, settingsManager,
      disabledBuiltinExtensions: ["mcp"], noPromptTemplates: true, noThemes: true, noContextFiles: true });
    await resourceLoader.reload();
    assert.deepEqual(resourceLoader.getExtensions().errors, []);
    const skills = resourceLoader.getSkills();
    assert.deepEqual(skills.diagnostics, []);
    for (const name of ["herdr", "deliver", "plan", "implement", "review", "peer-review", "orchestrate", "agy-review"]) {
      assert.equal(skills.skills.filter(skill => skill.name === name).length, 1, `${name} discovered from copied resources`);
    }
    assert.ok(!skills.skills.some(skill => ["pi-session", "handoff"].includes(skill.name)), "No separate old or new handoff skill");
    assert.equal(resourceLoader.getExtensions().extensions.filter(extension => extension.commands.has("handoff")).length, 1);
    mock.method(childProcess.ChildProcess.prototype, "spawn", forbidden("spawn"));
    for (const name of ["spawnSync", "execSync", "execFileSync"]) mock.method(childProcess, name, forbidden(name));
    syncBuiltinESMExports();
    mock.method(globalThis, "fetch", forbidden("fetch"));
    const id = randomUUID(), file = join(scratch, `${id}.jsonl`);
    let parentId = null;
    const entries = [];
    const append = (entryId, fields) => { entries.push({ id: entryId, parentId, timestamp: new Date(timestamp).toISOString(), ...fields }); parentId = entryId; };
    append("thinking", { type: "thinking_level_change", thinkingLevel: "off" });
    append("request", { type: "message", message: { role: "user", content: "Synthetic historical parent request", timestamp } });
    append("old-call", { type: "message", message: { ...assistant([{ type: "toolCall", id: "old-tool-id", name: "subagent",
      arguments: { action: "spawn", name: "historical-worker", message: "Historical task: never replay" } }]), stopReason: "toolUse" } });
    append("old-result", { type: "message", message: { role: "toolResult", toolCallId: "old-tool-id", toolName: "subagent",
      content: [{ type: "text", text: "Historical accepted worker" }], details: { childId: "old-child" }, isError: false, timestamp } });
    append("old-state", { type: "custom", customType: "subagent-state", data: { stateOnly: "LEGACY_STATE_ONLY", children: [{ id: "old-child", state: "running" }] } });
    append("old-report", { type: "custom_message", customType: "subagent-report", content: "Historical full delegated report: synthetic evidence, not new approval", display: true,
      details: { childId: "old-child", resultPath: "/synthetic/historical-report.md" } });
    append("agy-call", { type: "message", message: { ...assistant([{ type: "toolCall", id: "agy-tool-id", name: "agy_review",
      arguments: { action: "spawn", name: "historical-agy", cwd, target: "synthetic", assignment: "Historical AGY review: never replay",
        permissions: "read-only", context: { mode: "none" } } }]), stopReason: "toolUse" } });
    append("agy-result", { type: "message", message: { role: "toolResult", toolCallId: "agy-tool-id", toolName: "agy_review",
      content: [{ type: "text", text: "Historical AGY reviewer accepted" }], details: { reviewerId: "old-reviewer", runId: "old-run", accepted: true, state: "starting" },
      isError: false, timestamp } });
    append("agy-state", { type: "custom", customType: "agy-review-state", data: { stateOnly: "LEGACY_AGY_STATE_ONLY" } });
    append("agy-report", { type: "custom_message", customType: "agy-review-report", display: true,
      content: "Historical AGY review report: synthetic evidence, not new approval\nFull report: /synthetic/agy-report.md",
      details: { resultPath: "/synthetic/agy-report.md" } });
    append("pi-start-call", { type: "message", message: { ...assistant([{ type: "toolCall", id: "old-pi-start", name: "pi_session_start",
      arguments: { name: "historical independent chat", task: "Historical handoff: never replay", permissions: "Historical evidence only" } }]), stopReason: "toolUse" } });
    append("pi-start-result", { type: "message", message: { role: "toolResult", toolCallId: "old-pi-start", toolName: "pi_session_start",
      content: [{ type: "text", text: "Historical native Pi ready; file reading unverified" }], details: { status: "ready", attemptId: "old-chat", hostTerminal: "told", handoffRead: "unverified" }, isError: false, timestamp } });
    if (compacted) append("compaction", { type: "compaction", summary: "Historical request summarized; old child must not reopen",
      firstKeptEntryId: "old-call", tokensBefore: 1000 });
    append("saved-leaf", { type: "message", message: assistant([{ type: "text", text: "Historical parent acknowledged report" }]) });
    const header = { type: "session", version: 3, id, cwd, timestamp: new Date(timestamp).toISOString() };
    await writeFile(file, [header, ...entries].map(entry => JSON.stringify(entry)).join("\n") + "\n");
    const manager = sdk.SessionManager.open(file);
    assert.equal(manager.getSessionId(), id);
    assert.equal(manager.getLeafId(), "saved-leaf");
    assert.deepEqual(manager.getEntries(), entries, "Opening v3 retains literal legacy records and tree without rewriting");
    ({ session } = await sdk.createAgentSession({ cwd, agentDir, modelRuntime, model, thinkingLevel: "off", settingsManager,
      resourceLoader, sessionManager: manager }));
    const errors = [];
    await session.bindExtensions({ mode: "print", onError: error => errors.push(error) });
    assert.equal(session.sessionId, id, "No replacement session");
    assert.equal(manager.getLeafId(), "saved-leaf", "Binding does not replay or append old child work");
    for (const name of supported) assert.ok(session.getActiveToolNames().includes(name), `Supported tool remains active: ${name}`);
    for (const name of ["subagent", "agy_review", "pi_session_start"]) assert.ok(!session.getActiveToolNames().includes(name));
    assert.match(session.systemPrompt, /herdr/);
    assert.match(session.systemPrompt, /deliver/);
    const requests = [];
    session.agent.streamFunction = (_actualModel, context) => {
      requests.push(structuredClone(context));
      const stream = new AssistantMessageEventStream();
      const message = { ...assistant([{ type: "text", text: "Offline continuation; no worker requested" }]), timestamp: Date.now() };
      stream.push({ type: "done", reason: "stop", message }); stream.end();
      return stream;
    };
    await session.prompt("Continue the same parent without replaying historical work.");
    assert.equal(requests.length, 1, "One fake model request, no automatic child/recovery turn");
    assert.equal(session.getLastAssistantText(), "Offline continuation; no worker requested");
    assert.equal(session.sessionId, id);
    assert.ok(manager.getBranch().some(entry => entry.id === "saved-leaf"), "Same saved leaf remains in the active branch");
    const history = requests[0].messages;
    const oldCall = history.find(message => message.role === "assistant" && message.content.some(block => block.type === "toolCall" && block.id === "old-tool-id"));
    assert.deepEqual(oldCall?.content, entries.find(entry => entry.id === "old-call").message.content, "Literal historical call reaches model boundary unchanged");
    const oldResult = history.find(message => message.role === "toolResult" && message.toolName === "subagent" && message.toolCallId === "old-tool-id");
    assert.deepEqual(oldResult?.content, [{ type: "text", text: "Historical accepted worker" }], "Old result reaches boundary without execution");
    const agyCall = history.find(message => message.role === "assistant" && message.content.some(block => block.type === "toolCall" && block.id === "agy-tool-id"));
    assert.deepEqual(agyCall?.content, entries.find(entry => entry.id === "agy-call").message.content, "Literal AGY call survives without a live tool");
    const agyResult = history.find(message => message.role === "toolResult" && message.toolCallId === "agy-tool-id");
    assert.deepEqual(agyResult, entries.find(entry => entry.id === "agy-result").message, "AGY result reaches boundary unchanged");
    const piCall = history.find(message => message.role === "assistant" && message.content.some(block => block.type === "toolCall" && block.id === "old-pi-start"));
    assert.deepEqual(piCall?.content, entries.find(entry => entry.id === "pi-start-call").message.content, "Literal retired Pi call survives without an alias");
    const piResult = history.find(message => message.role === "toolResult" && message.toolCallId === "old-pi-start");
    assert.deepEqual(piResult, entries.find(entry => entry.id === "pi-start-result").message, "Old native result stays readable, unchanged and inert");
    assert.match(JSON.stringify(history), /Historical AGY review report/);
    assert.ok(!JSON.stringify(history).includes("LEGACY_AGY_STATE_ONLY"), "AGY runtime state is not model instructions");
    assert.match(JSON.stringify(history), /Historical full delegated report/);
    assert.match(JSON.stringify(history), /Historical parent acknowledged report/);
    assert.equal(JSON.stringify(history).includes("Historical request summarized"), compacted, "Actual compaction projection is retained");
    assert.ok(!JSON.stringify(history).includes("LEGACY_STATE_ONLY"), "Custom state remains history, not model instructions");
    const declared = getCurrentTools(history).map(tool => tool.name);
    for (const name of ["subagent", "agy_review", "pi_session_start"]) assert.ok(!declared.includes(name), "Historical tool name is not redeclared");
    for (const name of supported) assert.ok(declared.includes(name), `${name} reaches current model tool declarations`);
    assert.deepEqual(errors, [], "Retained extension hooks complete normally");
    assert.deepEqual(manager.getEntries().slice(0, entries.length), entries, "Original entries survive continuation unchanged");
    assert.equal(manager.getSessionId(), id);
    assert.equal(manager.getBranch().filter(entry => entry.type === "message" && entry.message.role === "toolResult" && entry.message.toolName === "subagent").length, 1, "No historical tool replay");
    assert.equal(manager.getBranch().filter(entry => entry.type === "message" && entry.message.role === "toolResult" && entry.message.toolName === "agy_review").length, 1, "No historical AGY replay");
    assert.equal(manager.getBranch().filter(entry => entry.type === "message" && entry.message.role === "toolResult" && entry.message.toolName === "pi_session_start").length, 1, "No historical native handoff replay");
    session.dispose(); session = undefined;
    await assert.rejects(access(join(agentDir, "agy-reviews")), { code: "ENOENT" }, "No new reviewer outputs");
    await assert.rejects(access(join(agentDir, "subagents")), { code: "ENOENT" }, "No new manager outputs");
    mock.restoreAll(); syncBuiltinESMExports();
  }
  assert.deepEqual(attempts, [], "Opening/binding/continuing causes zero automatic processes or network requests");
  console.log("PASS: real SDK preserves v3 legacy child history/compaction at the fake model boundary, discovers current skills/tools without subagent/agy_review, and does not relaunch children or create manager/reviewer outputs. Real-provider acceptance and Core routing remain unproved.");
} finally {
  session?.dispose();
  mock.restoreAll(); syncBuiltinESMExports();
  for (const key of Object.keys(process.env)) delete process.env[key];
  Object.assign(process.env, previousEnv);
  await rm(scratch, { recursive: true, force: true });
}
