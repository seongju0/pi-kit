# Review orchestration

For standalone, peer and delivery review. The coordinator owns coverage and synthesis; the caller owns remediation and publication. Leaves follow Review's assigned perspective, not this orchestration.

## Choose the role and depth

The current review owner coordinates unless the caller delegates coordination. A direct review or peer-review request includes the bounded read-only specialist delegation unless narrowed. Tools and skill loading grant nothing. Delegated coordinators need explicit leaf permission; never launch a coordinator under a coordinator.

**Judge surface, not lines.** A short contract change can be substantial; a large mechanical edit may not be.

- **Small/local:** One reviewer covers all four perspectives internally. Standalone defaults to in-process; a delegated reviewer does it directly.
- **Substantial:** Changes cross responsibilities, shared contracts, persistence, transactions, external effects, complex consumers or one reviewer's context capacity. Launch four fresh read-only leaves sequentially: context/design → correctness/integration → local implementation → tests/assurance. No parallel fan-out, nesting below leaves or next-stage launches.
- Honor explicit limits, including one reviewer or parent-only. Extra reviewers require a distinct material risk, project requirement or explicit request. A delegated coordinator must obtain a larger bound from its parent first.

Standalone review without a supported child route may run in-process with disclosure unless delegation or a selected model is required. This never satisfies independent delivery review or enables parent-only Pi delivery.

## Pi reviewer models and launch

These defaults apply to Pi reviewer children in direct, peer and delivery review:

| Role | Default |
| --- | --- |
| Delegated review coordinator or single full-review child | `anthropic/claude-opus-5-5` |
| Specialist pass or focused re-review child | `anthropic/claude-opus-5-5` |

Keep the current session's model. Honor scoped overrides. No thinking level is prescribed; omit it unless specified. Report observed model/thinking where available; requested isn't verified.

Read [Herdr](../../herdr/SKILL.md) and [Parent-owned chat children](../../herdr/references/delegation.md) fully before launching in Pi. Use exact physical models via Core/chat, not aliases or independent sessions. Missing Core, template, launcher or selected model blocks that delegation. Never circumvent a denial or silently substitute. Other harnesses use their supported children.

**Explicit [AGY review](../../agy-review/SKILL.md):** Follow its setup, configured model/thinking and reviewer-only startup exception per child. Read-only isn't a sandbox.

- A current-session coordinator stays in place. Launch one AGY leaf for small work or one per specialist pass.
- A caller delegating coordination launches one AGY coordinator with bounded leaf permission. It uses the same recipe per authorized leaf.

## Assign and collect each pass

Give each child a self-contained assignment:

- **Role:** perspective, launch limits, stop condition, private report path and immediate-parent address. No edits, commits, publication, external writes or shared-runtime commands. Name separately authorized safe checks. Don't coach reviewers toward a clean verdict.
- **Stable target:** repository/worktree, base, range, HEAD and actual staged, unstaged and task-owned untracked contents. Verify diffs or hashes; paths and HEAD miss dirty content.
- **Intent:** flow, constraints, trade-offs, exclusions, required skills, exact sources and caller/test entry points. No inherited Context attachment or approvals.
- **Later passes:** brief flow, relevant findings, open questions and prior report paths. Require independent verification and contradictions, not agreement. Don't paste accumulating transcripts.

Read each full report before continuing. Verify claims, coverage and source identity. Keep concise dispositions with reasons, gaps and references. Clean up accepted leaves; finish or stop all before reporting to the immediate parent. Idle or exit isn't acceptance. Never automatically replay an uncertain launch or delivery.

## Source stability and early stop

Freeze edits, formatting, rebases and remediation. Recheck identity before each pass and synthesis. On drift, separate snapshots, identify affected conclusions and repeat only necessary passes. Never reset another owner's work.

If design or correctness requires fundamental rework, stop before reviewing soon-to-be-replaced code. Return findings and incomplete coverage, not approval or permission to fix.

## Integrated judgment and re-review

Reconcile disagreements across all four perspectives. Verify whole-flow coverage including writers, consumers and new variants. Don't count votes or extrapolate a narrow check.

Return one Review assessment with exact scope, defects, design improvements, questions, test recommendations, limits and links to specialist reports. The calling parent reads it and relevant evidence, independently verifies consequential claims and owns acceptance.

Focused re-review retains the selected route/model unless overridden. After authorized remediation, the caller commissions:

- **Meaningful delta:** normally one fresh focused leaf without delegation. Review the delta and affected perspectives. Trivial corrections need no automatic repeat.
- **Unfinished or invalidated coverage:** name the gaps. A current coordinator commissions remaining/affected specialists. A non-coordinating caller such as Deliver commissions a fresh bounded coordinator. Don't blindly restart all four.

Re-review verifies changed source, never authorizes fixes or publication.
