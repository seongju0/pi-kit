# Pi stage models

Explicit choices win. Otherwise use these defaults in Pi Roam and Herdr Pi. Other environments keep their own policy.

| Responsibility | Model |
| --- | --- |
| Planning | `openai-codex/gpt-6.3-astra` |
| Implementation and fixes, standalone or under Deliver | `openai-codex/gpt-6.2-sol` |
| Independent review, including specialists | `anthropic/claude-opus-5-6` |
| Delegated publication | Parent’s observed physical model |

**Match the work, not the title.** The selected model writes the plan, code or review. A matching parent can work directly unless independence is required. Otherwise the parent coordinates and assigns the stage when authorized. Never review your own implementation as an independent reviewer.

**Check before work.** Verify the selected provider and model before edits. A worker reports a mismatch instead of delegating again. If the required model or route is unavailable, stop and report the blocker. Don't silently substitute.
