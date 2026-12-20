# Interactive AGY review

Only for an explicitly requested visible reviewer or separate terminal tab. Never use this to recover a failed Core review. Keep the [main skill's](../SKILL.md) target, evidence and authority rules. Loading or installing guidance doesn't request launch.

## Prepare one task

Read [Herdr](../../herdr/SKILL.md) and its Core/layout CLI guidance. Require an unambiguous Core environment. Match your terminal address in `herdr-app ls` to the caller's pane and tab, not keyboard focus. Missing prerequisites block.

Prepare a self-contained first message with verified values:

- **Target:** purpose, absolute worktree, branch, HEAD, PR URL if applicable. For committed work use the actual base..head even on a clean tree. Separate staged, unstaged and relevant untracked files. Ask if unclear. No fetch or new worktree unless needed and authorized.
- **Intent:** settled behavior, exclusions, trade-offs and existing checks with revisions and limits. Report drift, don't silently update the target.
- **Reads:** applicable Review skill, shared code-change and testing guidance, repository instructions, full requested diff, callers, consumers, tests and docs. Check actual behavior, not just spec conformance.
- **Permissions:** source inspection, authorized attachment and reads, private report and caller notification only. No fixes, Context edits, external writes, runtime/tests, databases, browsers, agents, commits, push, PR comments, merge, deploy, flags, production or PHI access by default. Specify separately authorized checks, effects and QA prerequisites.
- **Return:** exact caller terminal, temporary private report path and the [findings and notification requirements](#collect-and-retain), including the quoted `hc send` rule. No credentials, PHI, transcript dump or parallel project summary.

Never pass `--dangerously-skip-permissions` to remove approval gates. Surface trust decisions to the person.

## Context instructions for the reviewer

The parent checks attachment using supported tools. Resolve supplied projects/issues; if unattached, search by goal and inspect a clear match. Ask on ambiguity or before switching. Pass only the owning project ID. Never create tracking for review.

Include the following in the **same first task**, not a separate Core setup exchange:

1. Without a supplied project ID, review the supplied scope without claiming attachment. Otherwise first discover Context via the host MCP listing and lazy dispatcher. Missing direct `context_*` declarations aren't conclusive.
2. Read advertised schemas and follow actual server identity. Typically read `~/.gemini/antigravity-cli/mcp/context_context/context_session.json`, then call:
   `call_mcp_tool({"ServerName":"context_context","ToolName":"context_session","Arguments":{"action":"status"}})`
   Omit `_session_id` everywhere; the hook supplies it. Use the dispatcher for subsequent tools.
3. If unattached, attach the supplied existing project. Stop on a different owner. Confirm attachment in the report; an ID or workspace isn't proof.
4. Follow installed Context guidance. Read current metadata, Brief and required documents via the catalog's pinned, bounded pages. Saved evidence isn't authority. Stop on missing or conflicting sources or discovery/call failures. Report the exact mechanism, checks and error.

## Launch once

Verify interactive flags with installed `agy --help`. Don't choose a model, agent or mode unless requested. AGY `--project` selects a workspace, never pass a Context UUID.

Follow [Session placement](../../herdr/references/placement.md) for a fresh tab in the caller's space. Use `["agy", "--prompt-interactive", "<prepared first task>"]` as argv. No print mode, `--continue` or `--conversation`.

Verify placement, selection and startup via layout, `hc get` and `hc read`. Retain and report partial IDs. Inspect uncertain effects; don't launch twice or resend the initial task. Work independently, then use `hc wait` when dependent. No sleeping or polling. Use exact-ID `hc send` for real follow-ups without changing focus.

## Collect and retain

Require severity-ranked actionable findings with `file:line` and evidence, separate questions, test review and exact scope/limits. No findings is valid.

The reviewer writes the full report, then sends outcome or blocker, reviewed revision (or no review), attachment result and absolute path. Use one quoted argument: `hc send <CALLER_TERMINAL_ID> "$message"`. Never interpolate report text into executable syntax.

Read the file and verify findings. Distinguish reported checks from your own. Return terminal/pane IDs, revision, attachment or blocker, findings and report path. Neither launch nor idle proves completion.

Leave the visible session open. Only when explicitly asked or agreed temporary: collect output, stop the owned reviewer with `hc kill`, check exit, close its exact pane if present, then `hc rm` and verify. Never sweep terminals or close the caller, its containing tab/space or pre-existing sessions.
