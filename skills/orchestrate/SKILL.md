---
name: orchestrate
description: Coordinate explicitly designated manager sessions and named interactive Pi workstreams, with bounded launch authority, scoped handoffs, evidence review and Context reconciliation. Use when the user asks this session to manage multiple workstreams or explicitly adopts workers under it. Not ordinary delegation, a single-change delivery request, automatic session recovery or permission to launch merely because this skill was loaded.
---

# Orchestrate

Manage named workstreams only when the user explicitly designates this session. The manager aligns direction, assigns work, verifies results and reconciles Context. It doesn't implement by default. For advice or a proposed breakdown, stop at the proposal.

## 1. Establish the mandate

**Three separate permissions:** manage the work, open independent sessions, perform each task.

- Agree on outcomes, named workers, dependencies, project owners, allowed effects and stopping points. Clarify material gaps before launch.
- One bounded batch can include routine follow-ups. Ask before expanding effects, adding or replacing workers, or continuing past the stop. “Manage” alone doesn't authorize implementation or publication.
- **Context is not authority.** Inspect attachment, current metadata, Brief and governing sources through supported tools. Ask before switching. Keep each project's conclusions with its owner; links don't transfer ownership or enroll sources.
- Missing required tools or sources block that work. Don't inspect private storage or invent a connector.

## 2. Choose the existing workflow

| Need | Route |
| --- | --- |
| Bounded parent-owned work in Pi | Read [Herdr](../herdr/SKILL.md) and [Parent-owned chat children](../herdr/references/delegation.md) fully. Use Core background children. |
| Explicitly authorized, human-steerable Pi workstream | Use available `handoff_start` for a new foreground native chat. Don't substitute a hidden worker. |
| Other harness | Use its supported route. |

Read and require the applicable skill: [Research](../research/SKILL.md), [Plan](../plan/SKILL.md), [Implement](../implement/SKILL.md) or [Review](../review/SKILL.md). Preserve stage models and narrower permissions.

When the user explicitly requests an independent session to [Deliver](../deliver/SKILL.md) a change, that session owns the pipeline. Don't duplicate its stages or delegate delivery orchestration to a stage child.

A new session doesn't imply a new worktree. Follow repository setup only as needed; don't replay it. Resolve unsupported lifetime requirements before launch. Don't add recovery, outlive-parent settings or another supervisor.

## 3. Delegate outcomes, not activity

### Keep a small roster

Prefer Pi's optional `orchestration` tool. Read current state before writing. Creation, transfer and same-ID relocation require native human confirmation. Without it, use native session/task notes (Pi task descriptions), not Context or another project summary.

Record manager identity and return address, named assignments, worker identities, responsibilities, stops, source references and results or blockers. Record only actual Context associations. Labels don't own the assignment. Neither roster proves attachment, permission or liveness.

- **Pi:** Prefer `pi_session` with observed `piSessionId`, `sessionFile` and optional `terminalId`. Neither a Core terminal nor a Herdr chat ID is a Pi session ID.
- **External:** Use `external` for non-Pi workers or external identity only.
- **History:** Retain `native_subagent` and `native_subagent_run` as references only. Don't migrate or replay them.

If a write fails or is uncertain, inspect before explicit correction. Repair only the missing reference within scope or disclose the gap. Never retry automatically or rerun work to repair metadata.

### Send one self-contained assignment

Use the launcher's first-task contract. Supply:

- **Outcome:** stage skill, accepted behavior, trade-offs, exclusions and exact stop.
- **Evidence:** verified worktree/base, project and pinned governing sources, supporting history and consequential unsaved changes. No transcript dump or duplicate plan.
- **Authority:** list current reads, edits, checks, external effects and delegation separately. No inherited attachment or approvals. Specify any bounded nesting; no further independent launches by default.
- **One owner per resource:** assign files, Git, services, databases, browsers and Context documents. Serialize conflicting changes; independent reads can proceed. Normally the manager owns the Brief, each specialist only its topic. No Context writes means no saves, questions or acknowledgements.
- **Return:** require startup confirmation of attachment and source access, then full result or blocker at the manager's exact address. Include source pins, checks, limits, artifacts and scope changes.

Reuse the stage artifact. For conversation-only results, arrange a private full-result file. Use bounded session output instead only if the entire result fits and the stage permits it. Core children follow the `Delegated report:` protocol; a path alone isn't enough. Transport doesn't replace project memory.

### No blind retries

Launch once. Verify returned IDs, placement, startup and actual delivery separately. Inspect uncertain effects before recovery. Follow [Herdr](../herdr/SKILL.md) for exact-ID messaging, busy or blocked workers and draft safety. Never bypass human decisions.

## 4. Reports over status

Work independently until a result is needed. Use one interruptible wait for the exact terminal per tool call; yield on a message. Don't sleep, poll screens or watch files. Visible sessions don't inherit child-tree waits, notifications or lifetime guarantees.

**Human steering wins.** Require workers to report changes in scope, sources, permissions or ownership. Clarify unclear direction with the user and reconcile assignments and dependencies before conflicting follow-ups. Don't undo human changes or treat a worker's account as new permission.

1. Read the full result and relevant artifacts. Verify consequential claims against sources. Separate reported checks from confirmed evidence. Idle, exit or notification isn't acceptance.
2. Resolve defects within scope. Ask about new choices, guarantees or effects. Don't automatically advance to implementation or publication.
3. Record disposition and exact result reference in the roster. Prefer a qualified journal entry or pinned document containing the full result over a temporary path/hash. Don't duplicate archives or turn recording into a closure gate.
4. Update changed Context claims at their owner using current revisions and pins. Preserve reasons, uncertainty and canonical evidence links; read back affected excerpts. Keep rosters, status, approval budgets and execution plans out.
5. Report accepted outcomes, limits and open decisions. Leave unfinished work pending. Keep persistent interactive sessions open; clean up only agreed temporary resources under Herdr's ownership rules.

## 5. Resume or transfer deliberately

After resume or compaction, reopen current sources and operational notes, compare retained conversation and verify worker identity and state before follow-ups or uncertain effects. Remembered IDs don't prove control. Missing notes mean unknown relationships. Don't scan or adopt sessions by shared directory or project.

A fork isn't a transfer. Require an explicit handoff naming the new manager, workers, assignments, current sources/results, unresolved effects and return address. Verify each worker and reconcile reporting destinations. If the former manager is unavailable, establish these facts with the user. Don't infer control from ancestry, redirect reports automatically or relaunch work.

The companion persists logical references, not process ownership or return-address changes. Neither route guarantees recovery, worker survival, report rerouting or permission enforcement. Native notes alone don't guarantee cross-session continuity.

## Example: planning only

A planner proposes public links for an authenticated-only export. Verify the constraint, request a scoped correction and assess the revised plan. Preserve the reasoning and open choices without claiming approval. Report back and stop; don't start implementation or close the requested interactive chat.
