import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { BACKGROUND_CONTEXT as ctx, Workspace } from "@earendil-works/pi-roam/v1";
import { Things } from "@earendil-works/pi-roam/v1/server";
import { owner, TEST_MODEL_PROVIDER, testHarness, testServer, type TestHarness } from "@earendil-works/pi-roam/v1/testing";
import { fauxAssistantMessage, fauxText, fauxToolCall } from "@earendil-works/pi-roam/v1/worker";
import type { TaskView } from "../../../extensions/task/state.ts";
import { TasksKind } from "../contract.ts";

const root = fileURLToPath(new URL("../../../", import.meta.url));
const prefix = "tools.seongju__pi_kit__tasks__";
const call = (tool: string, args: object = {}) => `${prefix}${tool}(${JSON.stringify(args)})`;

async function run(h: TestHarness, expression: string) {
  h.respond([
    fauxAssistantMessage([fauxToolCall("codemode", { code: `return await ${expression};` })], { stopReason: "toolUse" }),
    fauxAssistantMessage([fauxText("Done.")]),
  ]);
  assert.equal((await h.ask("Check synthetic tasks.", ctx)).status, "done");
  const result = h.results().at(-1);
  assert.ok(result);
  return result;
}

async function tasks(h: TestHarness, tool: string, args?: object): Promise<TaskView[]> {
  const result = await run(h, call(tool, args));
  assert.equal(result.isError, false, result.text);
  return JSON.parse(result.text.slice(result.text.indexOf("{"))).tasks;
}

test("Roam tasks opt in per place, use atomic dependency rules, and reopen on the same session only", async t => {
  const server = await testServer({ plugins: [root, TEST_MODEL_PROVIDER] }, ctx);
  const sessions: TestHarness[] = [];
  t.after(async () => {
    try {
      await Promise.all(sessions.map(h => h.close(ctx)));
    } finally {
      await server.close(ctx);
    }
  });
  const start = async () => {
    const harness = await testHarness(server, { plugins: [root] }, ctx);
    sessions.push(harness);
    return harness;
  };
  const principal = await owner(server, ctx);
  const inherit = (h: TestHarness) => server.host.root(async c => {
    const here = await c.get(Workspace, { workspace: h.workspace });
    await here.setPrivate!({ private: false }, c);
  }, ctx, { principal });

  const h = await start();
  let refused = await run(h, call("list"));
  assert.equal(refused.isError, true, refused.text);
  assert.match(refused.text, /seongju__pi_kit__tasks__list/);
  const { thing } = await server.host.root(async c => {
    const workspace = await (await c.get(Things, {})).pi({}, c);
    const place = await c.get(Workspace, { workspace });
    return place.makeThing!({ kind: TasksKind.name, name: "Session tasks", input: {} }, c);
  }, ctx, { principal });
  await inherit(h);
  await h.held(thing, held => held.depth > 0 && held.granted.has("use"), ctx);
  assert.deepEqual(await tasks(h, "list"), []);

  const [prerequisite] = await tasks(h, "create", { subject: "Prepare fixture", description: "Synthetic prerequisite" });
  assert.equal(prerequisite!.id, "1");
  const [dependent] = await tasks(h, "create", {
    subject: "Read fixture", description: "Synthetic dependent", dependsOn: [prerequisite!.id],
  });
  assert.equal(dependent!.id, "2");
  assert.deepEqual(dependent!.blockedBy, [prerequisite!.id]);

  refused = await run(h, call("update", { id: dependent!.id, subject: "Must not be saved", status: "in_progress" }));
  assert.equal(refused.isError, true, refused.text);
  assert.match(refused.text, /blocked by #1/);
  assert.deepEqual(await tasks(h, "get", { id: dependent!.id }), [dependent]);
  refused = await run(h, call("update", { id: prerequisite!.id, dependsOn: [dependent!.id] }));
  assert.equal(refused.isError, true, refused.text);
  assert.match(refused.text, /cycle/);
  assert.deepEqual(await tasks(h, "get", { id: prerequisite!.id }), [prerequisite]);
  refused = await run(h, call("create", { subject: "Invalid fixture", description: "", dependsOn: ["99"] }));
  assert.equal(refused.isError, true, refused.text);
  assert.match(refused.text, /Dependency #99 does not exist/);

  const parallel = await run(h, `Promise.all([${call("create", { subject: "Parallel A", description: "" })}, ${call("create", { subject: "Parallel B", description: "" })}])`);
  assert.equal(parallel.isError, false, parallel.text);
  assert.deepEqual((await tasks(h, "list")).map(task => task.id), ["1", "2", "3", "4"]);
  await tasks(h, "update", { id: prerequisite!.id, status: "completed" });
  const [started] = await tasks(h, "update", { id: dependent!.id, status: "in_progress" });
  assert.equal(started!.status, "in_progress");
  assert.deepEqual(started!.blockedBy, []);

  const other = await start();
  await inherit(other);
  await other.held(thing, held => held.depth > 0 && held.granted.has("use"), ctx);
  assert.deepEqual(await tasks(other, "list"), []);
  const [otherTask] = await tasks(other, "create", { subject: "Separate session", description: "" });
  assert.equal(otherTask!.id, "1");

  const before = await tasks(h, "list");
  assert.equal(before[0]!.subject, "Prepare fixture");
  await h.restart(ctx);
  assert.deepEqual(await tasks(h, "list"), before);
  const [afterRestart] = await tasks(h, "create", { subject: "After reopen", description: "" });
  assert.equal(afterRestart!.id, "5");
});
