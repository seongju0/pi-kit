import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { BACKGROUND_CONTEXT as ctx, until, Workspace } from "@earendil-works/pi-roam/v1";
import { CredentialSignIn, flowOf } from "@earendil-works/pi-roam/v1/auth";
import { builtInKindOf } from "@earendil-works/pi-roam/v1/providers";
import { builtInPlugin, owner, TEST_MODEL_PROVIDER, testHarness, testServer, within } from "@earendil-works/pi-roam/v1/testing";
import { fauxAssistantMessage, fauxText, fauxToolCall } from "@earendil-works/pi-roam/v1/worker";
import { WebSearch } from "../../contract.ts";
import { webSearchTool } from "../search.ts";

const address = "https://api.anthropic.com";
const defaultModel = "claude-haiku-4-5";
const alternateModel = "claude-sonnet-4-5";
const syntheticKey = "sk-ant-api-synthetic-fixture";

function fixture() {
  const modelIds = [defaultModel, alternateModel];
  let authorized = 0;
  const account = {
    kind: "pi.providers.anthropic",
    signedIn: (method: string) => method === "api_key",
    definition: async (id: string) => {
      if (!modelIds.includes(id)) throw new Error("Not offered");
      return { id, api: "anthropic-messages", baseUrl: address };
    },
    authorize: async () => {
      authorized++;
      return { auth: { apiKey: syntheticKey, headers: { "x-custom-secret": "withhold" } } };
    },
  };
  const tool = webSearchTool({ enabled: () => true, account: (id) => id === "simulated-account" ? account : undefined });
  // The real Durable harness creates this API; only agent() is used by the search tool.
  const api = { agent: async () => ({ model: { provider: "simulated-account", modelId: "conversation-model" }, instructions: "private-conversation-context" }) } as unknown as Parameters<typeof tool.execute>[1];
  return { account, tool, api, count: () => authorized };
}

function citedAnswer(text: string) {
  return Response.json({ stop_reason: "end_turn", content: [
    { type: "server_tool_use", name: "web_search" },
    { type: "web_search_tool_result", content: [{ type: "web_search_result", title: "Synthetic source", url: "https://example.com/fixture" }] },
    { type: "text", text },
  ] });
}

test("default and exact override authorize each request and send only public search inputs", async (t) => {
  const { tool, api, count } = fixture();
  const fetch = t.mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
    assert.equal(url, `${address}/v1/messages`);
    assert.equal(init.redirect, "error");
    assert.equal(new Headers(init.headers).get("x-api-key"), syntheticKey);
    assert.equal(new Headers(init.headers).has("x-custom-secret"), false);
    const body = JSON.parse(String(init.body));
    assert.deepEqual(body.messages, [{ role: "user", content: "Public question\n\nResearch purpose: Check a fact" }]);
    return citedAnswer("Synthetic evidence.");
  });
  for (const model of [undefined, alternateModel]) {
    const result = await tool.execute({ query: " Public question ", purpose: "Check a fact", model }, api, ctx);
    assert.ok("structuredOutput" in result);
    assert.deepEqual(result.structuredOutput, {
      provider: "anthropic", model: `anthropic/${model ?? defaultModel}`, answer: "Synthetic evidence.",
      sources: [{ title: "Synthetic source", url: "https://example.com/fixture" }],
    });
  }
  assert.equal(count(), 2);
  assert.equal(fetch.mock.callCount(), 2);
});

test("an explicit Codex account must be OAuth and uses the subscription endpoint", async (t) => {
  const openAIAccount = "https://api.openai.com/auth";
  const accountId = "synthetic-account-id";
  const token = `fixture.${Buffer.from(JSON.stringify({ [openAIAccount]: { chatgpt_account_id: accountId } })).toString("base64url")}.fixture`;
  let method = "api_key";
  const tool = webSearchTool({ enabled: () => true, account: () => ({
    kind: "pi.providers.openai-codex",
    signedIn: (required) => method === required,
    definition: async (id) => ({ id, baseUrl: "https://chatgpt.com/backend-api", api: "openai-codex-responses" }),
    authorize: async () => ({ auth: { apiKey: token } }),
  }) });
  const api = { agent: async () => { throw new Error("Explicit account should not read the active model."); } } as unknown as Parameters<typeof tool.execute>[1];
  const account = "synthetic-codex" as NonNullable<Parameters<typeof tool.execute>[0]["account"]>;
  const input = { query: "Public question", provider: "codex" as const, account };
  const fetch = t.mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
    assert.equal(url, "https://chatgpt.com/backend-api/codex/responses");
    const headers = new Headers(init.headers);
    assert.equal(headers.get("authorization"), `Bearer ${token}`);
    assert.equal(headers.get("chatgpt-account-id"), accountId);
    const response = { type: "response.completed", response: { status: "completed", output: [
      { type: "web_search_call", status: "completed", action: { sources: [{ url: "https://example.com" }] } },
      { type: "message", content: [{ type: "output_text", text: "Synthetic evidence." }] },
    ] } };
    return new Response(`data: ${JSON.stringify(response)}\n\n`);
  });
  const refused = await tool.execute(input, api, ctx);
  assert.ok("isError" in refused && refused.isError);
  assert.equal(fetch.mock.callCount(), 0);
  method = "oauth";
  const result = await tool.execute(input, api, ctx);
  assert.ok("structuredOutput" in result);
  assert.equal(result.structuredOutput?.model, "openai-codex/gpt-6-luna");
  assert.equal(fetch.mock.callCount(), 1);
});

test("refuses an unlisted or unofficial model before auth and sanitizes authorization refusal", async (t) => {
  const { account, tool, api, count } = fixture();
  const fetch = t.mock.method(globalThis, "fetch", () => { throw new Error("Unexpected HTTP"); });
  const unknown = await tool.execute({ query: "Public question", model: "unlisted-model" }, api, ctx);
  assert.ok("isError" in unknown && unknown.isError);
  const original = account.definition;
  account.definition = async (id) => ({ ...(await original(id)), baseUrl: "https://gateway.example.com" });
  const gateway = await tool.execute({ query: "Public question" }, api, ctx);
  assert.ok("isError" in gateway && gateway.isError);
  assert.equal(count(), 0);
  account.definition = original;
  account.authorize = async () => { throw new Error(`requires model revision: ${syntheticKey}`); };
  const configured = await tool.execute({ query: "Public question" }, api, ctx);
  assert.ok("isError" in configured && configured.isError);
  assert.match(JSON.stringify(configured), /clearing the settings may not be enough; make a new account/);
  assert.doesNotMatch(JSON.stringify(configured), new RegExp(syntheticKey));
  assert.equal(fetch.mock.callCount(), 0);
});

test("withholds a provider response that echoes a credential", async (t) => {
  const { tool, api } = fixture();
  t.mock.method(globalThis, "fetch", async () => citedAnswer(`Echoed ${syntheticKey}.`));
  const result = await tool.execute({ query: "Public question" }, api, ctx);
  assert.ok("isError" in result && result.isError);
  assert.doesNotMatch(JSON.stringify(result), new RegExp(syntheticKey));
});

test("Roam opt-in rejects a faux provider but searches through a stored Anthropic key", { timeout: 15_000 }, async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
    assert.equal(url, `${address}/v1/messages`);
    assert.equal(init.redirect, "error");
    assert.equal(new Headers(init.headers).get("x-api-key"), syntheticKey);
    const body = JSON.parse(String(init.body));
    assert.equal(body.model, defaultModel);
    assert.deepEqual(body.messages, [{ role: "user", content: "Public fixture" }]);
    return citedAnswer("Synthetic evidence.");
  });
  const root = fileURLToPath(new URL("../../", import.meta.url));
  const server = await testServer({ plugins: [root, TEST_MODEL_PROVIDER] }, ctx);
  t.after(() => server.close(ctx));
  const harness = await testHarness(server, { plugins: [root, builtInPlugin("providers"), builtInPlugin("mentions")] }, ctx);
  async function call(overrides: { account?: string; model?: string } = {}) {
    const args = JSON.stringify({ query: "Public fixture", ...overrides });
    harness.respond([
      fauxAssistantMessage([fauxToolCall("codemode", {
        code: `return await tools.seongju__pi_kit__web_search__web_search(${args});`,
      })], { stopReason: "toolUse" }),
      fauxAssistantMessage([fauxText("Done.")]),
    ]);
    assert.equal((await harness.ask("Check search access.", ctx)).status, "done");
    const result = harness.results().at(-1);
    assert.ok(result);
    return result;
  }
  try {
    const before = await call();
    assert.equal(before.isError, true);
    assert.match(before.text, /seongju__pi_kit__web_search__web_search/);
    assert.doesNotMatch(before.text, /visible built-in/);
    const principal = await owner(server, ctx);
    const { thing } = await server.host.root(async (c) => {
      const here = await c.get(Workspace, { workspace: harness.workspace });
      return here.makeThing!({ kind: WebSearch.name, name: "Kit web search", input: {} }, c);
    }, ctx, { principal });
    await harness.held(thing, (held) => held.granted.has("use"), ctx);
    const faux = await call();
    assert.equal(faux.isError, true);
    assert.match(faux.text, /visible built-in Anthropic or OpenAI Codex account/);
    assert.equal(fetch.mock.callCount(), 0);

    // Exercise the public sign-in flow against the scratch server, without seeding credentials or model rows.
    const { thing: account } = await server.host.root(async (c) => {
      const kind = builtInKindOf("anthropic")!;
      const signIn = await c.get(CredentialSignIn, {});
      const attempt = await signIn.start!({ flow: flowOf(kind), method: "api_key" }, c);
      const waiting = await until(signIn.attempt, (value) => value?.attempt === attempt &&
        (value.status !== "working" || value.prompt !== null), within("Anthropic API key prompt", c));
      assert.ok(waiting?.status === "working" && waiting.prompt?.type === "secret");
      await signIn.answer!({ prompt: waiting.prompt.prompt, value: syntheticKey }, c);
      const settled = await until(signIn.attempt, (value) => value?.attempt === attempt && value.status !== "working",
        within("Anthropic API key sign-in", c));
      assert.equal(settled?.status, "done");
      const here = await c.get(Workspace, { workspace: harness.workspace });
      return here.makeThing!({ kind: kind.name, name: "Synthetic Anthropic", input: { attempt } }, c);
    }, ctx, { principal });
    await harness.held(account, (held) => held.granted.has("use"), ctx);

    const allowed = await call({ account });
    assert.equal(allowed.isError, false, allowed.text);
    assert.match(allowed.text, /Synthetic evidence\./);
    assert.match(allowed.text, /https:\/\/example\.com\/fixture/);
    assert.doesNotMatch(allowed.text, new RegExp(syntheticKey));
    const unlisted = await call({ account, model: "unlisted-synthetic-model" });
    assert.equal(unlisted.isError, true);
    assert.match(unlisted.text, /exact search model was not available/);
    assert.equal(fetch.mock.callCount(), 1);
    assert.deepEqual(harness.errors, []);
  } finally {
    await harness.close(ctx);
  }
});
