import { searchAnthropic } from "./anthropic.ts";
import { searchCodex } from "./codex.ts";
import type { SearchAnswer, SearchRequest } from "./shared.ts";

// Explicit defaults, not a heuristic model picker. Change these as your needs evolve.
export const DEFAULT_MODELS = { anthropic: "claude-haiku-4-5", codex: "gpt-6-luna" };

export type SearchInput = {
  provider: keyof typeof DEFAULT_MODELS;
  credentialProvider: "anthropic" | "openai" | "openai-codex";
  model: { id: string; api: string; baseUrl: string };
  auth: { apiKey?: string; headers?: Record<string, string | null>; baseUrl?: string };
  query: string;
  purpose?: string;
  signal?: AbortSignal;
};

const endpoints = {
  anthropic: { provider: "anthropic", api: "anthropic-messages", baseUrl: "https://api.anthropic.com", path: "/v1/messages" },
  openai: { provider: "codex", api: "openai-responses", baseUrl: "https://api.openai.com/v1", path: "/responses" },
  "openai-codex": { provider: "codex", api: "openai-codex-responses", baseUrl: "https://chatgpt.com/backend-api", path: "/codex/responses" },
};

function normalizedBaseUrl(value: string) {
  return URL.parse(value)?.href.replace(/\/+$/, "");
}

function legacyAccountId(apiKey: string) {
  try {
    const claims = JSON.parse(Buffer.from(apiKey.split(".")[1] ?? "", "base64url").toString("utf8"));
    const accountId = claims?.["https://api.openai.com/auth"]?.chatgpt_account_id;
    if (typeof accountId === "string" && accountId.trim()) return accountId;
  } catch { /* Invalid login payload. Do not expose token data in the error. */ }
  throw new Error("Codex login has no ChatGPT account ID; log in again.");
}

// Callers enforce login policy and resolve credentials before calling. Usage cost is not priced here.
export async function runSearch({ provider, credentialProvider, model, auth, query, purpose, signal }: SearchInput): Promise<SearchAnswer> {
  signal?.throwIfAborted();
  query = query.trim();
  if (!query) throw new Error("Search query must not be blank.");
  if (!model.id.trim()) throw new Error("Search model ID must not be blank.");
  const { apiKey } = auth;
  if (!apiKey?.trim()) throw new Error(`No credentials available for ${credentialProvider}. Use /login.`);

  // Validate both URLs; an official auth override must not make a gateway model eligible.
  const endpoint = endpoints[credentialProvider];
  if (!endpoint || endpoint.provider !== provider || endpoint.api !== model.api ||
      normalizedBaseUrl(model.baseUrl) !== endpoint.baseUrl ||
      (auth.baseUrl !== undefined && normalizedBaseUrl(auth.baseUrl) !== endpoint.baseUrl)) {
    throw new Error("Web search supports official Anthropic and OpenAI subscription endpoints only; this model's API/base URL is not supported.");
  }

  // Resolved headers may already include subscription account metadata; preserve it.
  const forwarded: [string, string][] = [];
  for (const [name, value] of Object.entries(auth.headers ?? {})) if (value !== null) forwarded.push([name, value]);
  const headers = new Headers(forwarded);
  headers.set("content-type", "application/json");
  if (provider === "anthropic") {
    headers.set("x-api-key", apiKey);
    headers.set("anthropic-version", "2023-06-01");
  } else {
    headers.set("authorization", `Bearer ${apiKey}`);
    headers.set("accept", "text/event-stream");
    if (credentialProvider === "openai-codex") {
      headers.set("chatgpt-account-id", legacyAccountId(apiKey));
      headers.set("OpenAI-Beta", "responses=experimental");
      headers.set("originator", "pi");
    }
  }
  const request: SearchRequest = {
    modelId: model.id, apiKey, headers: Object.fromEntries(headers),
    url: endpoint.baseUrl + endpoint.path, query, purpose, signal,
  };
  return provider === "anthropic" ? searchAnthropic(request) : searchCodex(request);
}
