# Review orchestration

For standalone, peer and delivery review. The coordinator owns coverage and synthesis; the caller owns remediation and publication. Leaves follow Review's assigned perspective, not this orchestration.

## Choose the role and depth

Check [stage models](../../engineering/model-selection.md) for independent review. The current review owner coordinates unless the caller delegates coordination. A direct review or peer-review request includes the bounded read-only specialist delegation unless narrowed. Tools and skill loading grant nothing. Delegated coordinators need explicit permission for specialist passes. If only the parent can launch, request each pass from the parent and wait for its full report. Never nest coordinators.

Cover design, correctness, local readability and tests in every review. These are questions, not a required number of agents.

- Review directly when the change is confined to one owner and its behavior can be verified from its callers and tests.
- For a shared contract, persistence change, permission boundary, transaction or external effect, ask an independent reviewer to trace the affected consumer or failure path. Name the assumption to challenge. Use separate passes only for distinct questions; never exceed four sequential leaves or the caller’s limit. No nested launches by leaves.
- Honor explicit reviewer and model choices. Use [Delegation](../../engineering/delegation.md) and the selected integration’s setup, permission and reporting rules. Read-only instructions are not a sandbox.

If standalone review lacks a supported child route, disclose in-process coverage unless an independent reviewer or selected model is required. This never satisfies independent delivery review.

## Assign and collect each pass

Give each child a self-contained assignment:

- **Role:** perspective, launch limits, stop condition, return channel and intended recipient. No edits, commits, publication, external writes or shared-runtime commands. Name separately authorized safe checks. Don't coach reviewers toward a clean verdict.
- **Stable target:** repository/worktree, base, range, HEAD and actual staged, unstaged and task-owned untracked contents. Verify diffs or hashes; paths and HEAD miss dirty content.
- **Intent:** flow, constraints, trade-offs, exclusions, required skills, exact sources and caller/test entry points. Do not assume access to project memory or inherit approvals.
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
