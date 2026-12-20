# Native Pi handoff

`/handoff` asks the current agent to open one fresh foreground native Pi chat using `handoff_start`. Add a natural-language request for a scoped task, desired existing local space or tab/session name; no arguments (including whitespace) requests a bare chat. The command starts an agent turn, not direct creation. It rejects busy callers or pending messages without queueing or interruption, and works through native RPC as well as Pi's terminal UI.

Use only for explicitly requested independent Pi conversations. Ordinary configured Herdr/Pi delegation still uses [parent-owned Core/chat children](../../skills/herdr/references/delegation.md); other harness routes are unchanged. The tool is also available for ordinary direct requests. There is no separate handoff skill, TUI/no-focus backend or manual fallback.

## Inputs and results

| Input | Meaning |
| --- | --- |
| `cwd` | Existing absolute directory; defaults to caller cwd even in another space (leading `@` normalized) |
| `space` | Exact existing local space ID, otherwise exact unique name across all spaces; omitted uses caller space. Empty spaces are valid; missing, ambiguous, remote or malformed targets block without fallback or space creation |
| `name` | Explicit session/tab name; omitted keeps native automatic titles |
| `model`, `thinking` | Exact `provider/model-id` and supported thinking level; omitted retains normal defaults |
| `task`, `permissions` | Self-contained verbatim task/scope/stop condition and separately stated current authority, not inherited approval |
| `context` | Existing `projectId` and optional `sources` (≤32 single-line references, ≤4096 characters each); requires a task |

A task requires separate permissions. The extension writes `/tmp/handoff-*/task.md` privately (`0700` directory, `0600` file), starts bare and sends one short instruction to read it completely. Full task text never enters subprocess argv or tab props. Bare launch creates no file and sends nothing; no task or Context owner is invented. The destination reads applicable guidance and complete pinned sources, attaches only when unattached, stops on another owner and reports the actual source/attachment result.

Results include exact attempt/chat and known space/tab/mod-pane/actual-host IDs, cwd/session path, operation stage and creation/delivery state. `ready` means backend readiness and any requested short instruction observed in the host timeline, possibly provisionally—not complete file read, Pi/task acceptance, Context attachment or completion. A bare JSONL file may not exist yet; no session ID is fabricated.

After creation dispatch the file is retained, even on cancellation or successful instruction observation. Remove it manually only after inspected complete-read evidence; `/tmp` is transport, not durable project memory. Uncertain effects are never automatically retried, resent, replaced or rolled back. Repeated calls are distinct attempts. Return/cancellation/parent shutdown leave the independent tab/host/backend open; only local CLI/observer resources are released. Follow-ups use the verified actual Core host address and [Herdr's draft-safe messaging](../../skills/herdr/SKILL.md), never forced input or guessed focused panes.

## Prerequisites and adoption

Requires Node 26+, current Pi extension APIs, a local caller `HC_TERMINAL_ID`, `herdr-app`, Herdr Core `hc` and installed native herdr-chat mod/host. The configured Pi executable must resolve to its stock package's declared binary; absolute Node/hc/native-host paths must be available. Reads `HERDR_APP_HOME` (otherwise `~/.config/herdr-app`), `mods/chat/config.json` and optional `data/herdr-chat/settings.json`; never rewrites settings. Existing configuration, identity, freshness and human-draft/dialog guards remain enforced; trust/auth prompts are reported, not answered.

For future manual adoption, copy or link this entire directory to `~/.pi/agent/extensions/handoff/`, or merge its `index.ts` into existing extension paths. Coordinate removal of the exact old `extensions/pi-session` link/config entry and obsolete `pi-session` skill link with new-directory adoption; do not leave both registered. Preserve unrelated settings/resources and integrate [kit guidance](../../defaults/AGENTS.template.md) through the [adoption guide](../../README.md#agent-assisted-local-adoption) selectively. Old session call/result history remains readable and inert; no migration, deletion, compatibility alias or installer is provided. Installation and reload require separate authority; developing this candidate performs neither.

## Checks

Run `node extensions/handoff/tests/test.mjs` then `npm test` with the existing Pi package (`PI_TEST_PACKAGE_ROOT` may select it). Tests use actual Pi extension loading and SDK sessions, temporary files/config, a fake model and synthetic external hc/herdr-app/host executables. They do not prove real provider interpretation, live physical UI timing, complete file consumption, attachment or independent runtime lifetime.
