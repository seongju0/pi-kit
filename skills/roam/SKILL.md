---
name: roam
description: Use Pi Roam’s native subagents for authorized delegation, including implementation, independent review and specialist passes. Not for launching independent sessions or managing Herdr terminals.
---

# Pi Roam delegation

**One session, one launcher.** Only the main agent spawns workers. Use `api("pi__subagents__tools")` in code mode. Missing tools block required delegation; don't open another session.

**Resolve the model.** Apply [stage defaults](../engineering/model-selection.md) before `spawn`. Match provider name (e.g. `openai-codex` → OpenAI Codex) and exact model in `pi__providers__model_provider__models`; pass the returned provider ID, exact model ID and supported thinking level. Honor requested thinking, otherwise use the parent’s level if supported. Ask on ambiguous matches or unsupported settings. Omitting `model` inherits the parent, not the stage default. Check the selection with `list`; don't claim runtime verification from a request alone.

**Fresh context, shared files.** Give each stage a fresh `task` per [Delegation](../engineering/delegation.md), not a fork. Set `location` for another worktree. Limit tools to the assignment. Neither a fresh conversation nor a tool list isolates writes.

**Return the report.** Use `wait: true` for a dependent step or let the final answer arrive as a message. Don't poll. Use `send` for questions and follow-ups. After acceptance, `stop` with `archive: true`.

**Flat review.** A delegated coordinator uses `send` to ask main for a specific check. Keep the coordinator asynchronous so main can respond. Main launches one authorized read-only specialist at a time, returns the full report for synthesis and handles cleanup. Follow [Review’s limits](../review/references/orchestration.md). No child spawns another.
