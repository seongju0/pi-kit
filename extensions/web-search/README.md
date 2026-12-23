# Search the public web

`web_search` asks a separate model to search and return an answer with source links. It sends your query, optional purpose and fixed instructions, **not the conversation**. Provider retention policies still apply. Never include credentials, private code, health information or sensitive records.

```js
const { answer, sources } = await tools.web_search({
  query: "What changed in the latest Node.js release?",
  purpose: "Assess upgrade impact"
})
```

The result also names the provider and model. Each source has a `title` and `url`. Anthropic’s numbered citations refer to this list. URLs retain provider query parameters. Search results aren’t independent verification of every claim.

## Which account does it use?

| Conversation provider | Required login | Default search model |
| --- | --- | --- |
| `anthropic` | Anthropic API key | `claude-haiku-4-5` |
| `openai` or `openai-codex` | OpenAI subscription | `gpt-6-luna` |

For another provider, specify `provider: "anthropic"` or `provider: "codex"`. Pass an exact `model` ID to override the [default](search.ts) for one call. Changing the helper doesn’t change your conversation model.

Pi handles credentials and OAuth refresh. An explicit Codex request from another provider selects configured `openai` auth first, otherwise legacy `openai-codex`. OpenAI API keys, Anthropic OAuth, custom gateways and redirects aren’t supported.

## If search fails

- Check that only one extension registers `web_search`. Disable `npm:pi-web-access` before enabling this one.
- Unknown models, missing search evidence or source URLs, provider errors and incomplete responses fail without switching providers. You can cancel the request; there’s no separate search deadline.
- Token estimates exclude search fees, subscription accounting and failed requests without a final result. Tests simulate HTTP, including legacy login behavior.

For page interaction or rendered content, follow your installed browser guidance instead. Personal sessions require an explicit request and account verification. Keep isolated automation separate. Never forward private browser context to search.

Inspired by [mitsuhiko’s native-web-search skill](https://github.com/mitsuhiko/agent-stuff/tree/0865c84/skills/native-web-search).
