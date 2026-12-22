# Parent-owned chat children

Core owns terminals, parenting, status and transport. Herdr Chat hosts stock Pi/AGY tools, trust and dialogs. Stage skills own tasks and acceptance. This isn't a permission sandbox.

## Before launch

Read [Herdr](../SKILL.md) and `hc --skill`. Verify and save the parent's exact `HC_TERMINAL_ID` for replies. The child's marker identifies itself.

For Herdr delegation, missing `HC_TERMINAL_ID`, Core, template or launcher blocks the assignment. Don't substitute another launcher, model or independent session. Required independent review cannot become parent-only delivery.

### Pi stage models

Honor explicit overrides. Otherwise use these defaults:

| Responsibility | Model |
| --- | --- |
| Planning | `openai-codex/gpt-6.3-astra` |
| Implementation and fixes, standalone or under Deliver | `openai-codex/gpt-6.2-sol` |
| Independent review, including specialists | `anthropic/claude-opus-5-6` |
| Delegated publication | Parent’s observed physical model |

The implementation model writes the code, not just the tests or report. If the parent uses another model, keep it as coordinator and assign the build to the implementation model. Verify the writer’s model before edits. Leave thinking unset unless specified. Explicit AGY review follows [AGY review](../../agy-review/SKILL.md).

### One assignment, one full report

Supply one self-contained first task:

- Role, outcome, worktree/base, required skills and full reads, accepted behavior, exclusions, checks and stop.
- Governing source IDs, pins and read targets. Label supporting history. Require attachment and access confirmation or a blocker. Supply complete accessible material when readers are unavailable.
- Current permissions for files, Git, tests, services, Context writes and bounded nesting. No inherited conversation, attachment or approvals. Give conflicting resources one owner.
- Requested physical model/thinking and a request for **observed** values or “unknown.” Selection isn't proof.
- Exact parent Core address and one private full report path assigned before launch. Reuse the stage artifact. Require source/revision scope, outcome, changes or findings, checks, limits and blockers.

For long or sensitive assignments use a private task file and a short instruction to read it fully. Keep reports private. Transport isn't project memory; never publish credentials or private payloads.

## Launch once

### Exact physical model — primary Deliver route

Read installed `pi-chat.md` frontmatter in `${XDG_CONFIG_HOME}/herdr-core/templates` if set, otherwise `$HOME/.config/herdr-core/templates` (Windows: `%APPDATA%/herdr-core/templates`). Missing root/file blocks launch.

Require exactly one owned `installed-by: herdr-chat` marker and one command line matching:

```text
^command: (?:'([^']+)' )?'([^']+)' --provider pi$
```

Reject duplicate, foreign or malformed entries, unsupported quoting and nonabsolute or nonexecutable paths. Last capture is the launcher; optional first capture is Windows Node only. Keep captures as separate argv entries in order. No eval, shell/YAML parsing, PATH shim or launcher registry.

```text
hc run --bg --json --parent <PARENT> --name <role> --cwd <absolute worktree> -- <captured argv…> --provider pi -- --model <provider/model-id> --thinking <valid level>
```

Construct argv directly. First separator belongs to Core, second to the launcher; explicit selectors follow configured arguments. Omit unspecified thinking. Supported levels where available: `off`, `minimal`, `low`, `medium`, `high`, `xhigh`, `max`. Invalid selectors can fail or default differently.

Record the returned ID. Confirm a live, non-error terminal labelled `herdr-chat.chat` running the expected host, not a recovered shell. Then `hc send` the first task **once**. Core idle isn't provider readiness. The host buffers startup input for up to 30 seconds. Don't probe the model first or resend during startup.

### Configured default launch

Without an exact model, use `pi-chat` or, for authorized ordinary AGY work, `agy-chat`. [AGY reviews](../../agy-review/SKILL.md) follow their reviewer-only direct-launch policy instead of this preset-task route.

```text
hc run --bg --json --parent <PARENT> --name <role> --cwd <absolute worktree> pi-chat <single first task>
```

Core combines preset instructions and task. Require `first_message.sent`; never send that task twice. A receipt doesn't prove readiness, source access or completion.

## Reports over status

- **No blind retries.** Inspect uncertain creation, delivery or report effects before recovery. If blocked, ask the person to inspect the child. Never force approval or overwrite a draft.
- Work independently until dependent. Use one interruptible `hc wait` for owned children per call. Yield on a message. Don't sleep, poll or watch files.
- Child writes its full report, then sends one ordinary message through `hc send <PARENT> <message>`: start with **`Delegated report:`**, then outcome/blocker and exact path. A short complete result may fit in the message if the stage permits. Never start with a slash command or bare absolute path.
- Parent reads the whole report and verifies important claims. Sender labels aren't authenticated authority. Idle, exit or notification isn't acceptance. Missing reports stay unresolved: `hc read` can diagnose, not replace or trigger a rerun.
- After acceptance, clean up finite owned workers per Core. Keep user-managed sessions. Finish or explicitly stop children before Continue as chat: conversion may kill descendants or strand replies. Pi-only reload keeps the address; host replacement or closure doesn't.

## Adoption and limits

Require both reviewed installer presets and the private real-Core immediate-send regression before live adoption. Merge guidance selectively; don't apply installer instructions or change personal/workplace files implicitly. Context injection belongs to its own repository.

Don't infer Pi session IDs from chat labels or cwd. Use observed IDs, session files, terminals and journal evidence for passive references. Preserve historical manager records and `.pi/agent/subagents` reports without replay. Never map old child IDs to Core terminals. Remove legacy discovery only in a separately authorized, quiescent transition that protects pending reports and loaded workers. No automatic archive, relay, recovery or outlive-parent guarantee.

SDK history checks don't prove live-provider acceptance. Core launch and report tests belong to the chat host; provider activation, personal cutover and native approvals require separate verification.
