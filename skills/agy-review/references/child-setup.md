# AGY review child setup

Every new Core reviewer uses this launch. [Herdr delegation](../../herdr/references/delegation.md) owns generic process, report and cleanup rules. The reviewer-only startup flag is the exception to ordinary native approvals.

## Launch once

1. Validate installed `agy-chat.md` using Herdr's template directory, unique ownership marker and absolute executable rules. Match exactly:
   `^command: (?:'([^']+)' )?'([^']+)' --provider agy$`.
   Keep optional Windows Node and launcher as separate argv entries. Don't edit templates, adapters or settings.
2. Launch directly, **without task or model/thinking flags**:

   `hc run --bg --json --parent <PARENT> --name <role> --cwd <absolute worktree> -- <captured argv…> --provider agy -- --dangerously-skip-permissions`

   First separator: Core. Second: provider arguments to `agy acp`. The flag auto-approves **all tools**, including commands, writes and MCP, only for new Core reviewers. It doesn't expand authority, enforce read-only behavior or make missing tools available.
3. Record the child ID. Verify `hc get <child> --json`: live, no error, expected AGY host (not a recovered shell), chat ID from label `herdr-chat.chat`.
4. Use the launcher's sibling `herdr-chat-host` (Windows: captured Node plus sibling `herdr-chat-host.mjs`). State directory: `${HERDR_APP_HOME:-$HOME/.config/herdr-app}/data/herdr-chat`. Confirm provider readiness with `inspect --chat <id> --state-dir <dir> --wait 'phase=idle' --timeout 60`. Core idle isn't enough.
5. Only for explicit overrides, apply [model selection](#explicit-model-or-thinking-override-only) now. Otherwise skip model probes.
6. Send `hc send <child> <first task>` once. Include installed preset sub-agent framing: direct launch sends no preamble or template task. Live/both starts with setup only; none/pinned with review.

Missing prerequisites, unexpected host/labels, errors or timeout block. Inspect uncertain delivery; never blindly resend, relaunch or fall back. Ask the person about remaining trust or permission gates; never treat them as publication delays. No programmatic approvals, `--force`, auth repair, reconfiguration, restart or changes to running children or pending approvals.

## Live Context: setup before review

**Withhold the review, source targets and handoff file/path.** Send only expected existing project UUID, exact parent address, setup/report permissions and these instructions. No assignment, Brief or project-document reads during setup.

1. Discover the native MCP server and lazy dispatcher. Read the advertised `context_session` schema. The server is usually `context_context`; missing direct `context_*` declarations don't establish absence.
2. Call `context_session` status. Always omit `_session_id`; native hooks supply identity.
3. If unattached, attach only the supplied project and check status again. A matching initial status suffices. Stop on another owner. Never create, switch or retry native calls.
4. Send one ordinary message via `hc send <PARENT>`:
   - `Delegated report: READY <expected UUID> <title>` only on completed status selecting that UUID.
   - Otherwise `Delegated report: BLOCKED <class>: <exact missing mechanism/error>`. Classes: `dispatcher-unavailable` (missing/initializing dispatcher or server publication only), `wrong-owner`, `auth-or-denied`, `schema-or-error`. Failed calls aren't missing publication.

**Only first-attempt dispatcher unavailability** permits one setup-only follow-up in the same conversation. Repeat discovery, status, conditional attach and confirmation without review content. All other failures or a second miss block. Inspect missing or ambiguous replies. No unconditional primer, timers, sleeps, polling, replacement child, review replay or pinned fallback.

Release review once after matching READY. This is child-reported evidence, not parser enforcement, proof of isolation or a guaranteed timing fix. Require current metadata, Brief and governing sources from the catalog via bounded pinned pages, plus supplied pins for both. Missing or conflicting sources block.

## Explicit model or thinking override only

Use the same ready child and host CLI before the first send. ACP has no model/thinking launch flags; host flags are handover-only.

- **Model requested:** resolve one listed model via `op … models`, then `op … set_model '{"model":"antigravity/<family>"}'`.
- **Thinking requested:** inspect current capabilities after any model change. Require membership in `state.capabilities.thinkingLevels`, then `op … set_thinking '{"level":"<level>"}'`. Thinking alone never changes the model.
- Inspect again. Record `state.model.id` and `state.thinking`; compare only requested fields. On nonzero exit, timeout, ambiguous/unlisted choice or mismatch, clean up and report. **Never send or substitute.**

Otherwise resume launch step 6. Host selection isn't vendor activation proof.
