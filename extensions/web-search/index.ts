import { calculateCost, Type } from "@earendil-works/pi-ai";
import { defineTool, type ExtensionAPI, type ExtensionContext } from "@earendil-works/pi-coding-agent";
import { DEFAULT_MODELS, runSearch } from "./search.ts";

type Provider = keyof typeof DEFAULT_MODELS;

function currentProvider(ctx: ExtensionContext): Provider {
  if (ctx.model?.provider === "anthropic") return "anthropic";
  if (ctx.model?.provider === "openai" || ctx.model?.provider === "openai-codex") return "codex";
  throw new Error("Web search supports Anthropic and Codex. Specify provider explicitly for this conversation model.");
}

function credentialSource(provider: Provider, ctx: ExtensionContext) {
  if (provider === "anthropic") return "anthropic";
  // Keep an active legacy login. Otherwise prefer Pi's current subscription provider.
  if (ctx.model?.provider === "openai-codex") return "openai-codex";
  return ctx.modelRegistry.getProviderAuthStatus("openai").configured ? "openai" : "openai-codex";
}

const tool = defineTool({
  name: "web_search",
  label: "Web Search",
  description: "Search the public web using a separate Anthropic or Codex model and return a concise answer with native source URLs. Defaults to the current model's provider family. Does not fetch arbitrary pages or verify every claim; follow installed browser guidance and the selected integration's skill for navigation, interaction or rendered inspection. Never send credentials, PHI, private code, or sensitive records to search.",
  promptSnippet: "Use web_search for public current or external information. It returns a search-backed answer and source links; follow installed browser guidance and the selected integration's skill when page interaction is needed. Honor explicit browser requests. Personal-session access requires an explicit request and intended-account verification; use a separate headless session without a personal profile for isolated automation.",
  parameters: Type.Object({
    query: Type.String({ minLength: 1, description: "Research question or search query. Public information only." }),
    purpose: Type.Optional(Type.String({ description: "Why the information is needed; helps focus the answer." })),
    provider: Type.Optional(Type.Union([Type.Literal("anthropic"), Type.Literal("codex")], { description: "Override the current provider family. No automatic fallback." })),
    model: Type.Optional(Type.String({ minLength: 1, description: "Exact helper model ID on the selected provider, overriding the explicit default." })),
  }),
  outputSchema: Type.Object({
    provider: Type.Union([Type.Literal("anthropic"), Type.Literal("codex")]),
    model: Type.String(),
    answer: Type.String(),
    sources: Type.Array(Type.Object({ title: Type.String(), url: Type.String() })),
  }),
  async execute(_id, params, signal, _onUpdate, ctx) {
    const query = params.query.trim();
    if (!query) throw new Error("Search query must not be blank.");
    const provider = params.provider ?? currentProvider(ctx);
    const credentialProvider = credentialSource(provider, ctx);
    const modelId = params.model ?? DEFAULT_MODELS[provider];
    const model = ctx.modelRegistry.find(credentialProvider, modelId);
    if (!model) throw new Error(`Search model ${credentialProvider}/${modelId} is unknown. No model was substituted.`);
    if (provider === "codex" && !ctx.modelRegistry.isUsingOAuth(model)) {
      throw new Error(`Codex search requires a subscription login for ${credentialProvider}; use /login. API-key OpenAI search is not supported by this extension.`);
    }
    if (provider === "anthropic" && ctx.modelRegistry.isUsingOAuth(model)) {
      throw new Error("This extension supports Anthropic API-key auth, not Anthropic subscription OAuth.");
    }
    signal?.throwIfAborted();
    const auth = await ctx.modelRegistry.getApiKeyAndHeaders(model);
    signal?.throwIfAborted();
    if (!auth.ok) throw new Error(`Search authentication failed: ${auth.error}`);
    const result = await runSearch({ provider, credentialProvider, model, auth, query, purpose: params.purpose, signal });
    calculateCost(model, result.usage);
    const data = { provider, model: `${credentialProvider}/${model.id}`, answer: result.answer, sources: result.sources };
    return {
      content: [{ type: "text", text: `Provider: ${data.provider}\nModel: ${data.model}\n\n${data.answer}\n\nSources:\n${data.sources.map((source, i) => `${i + 1}. ${source.title}\n   ${source.url}`).join("\n")}` }],
      details: data, structuredContent: data, usage: result.usage,
    };
  },
});

export default function (pi: ExtensionAPI) { pi.registerTool(tool); }
