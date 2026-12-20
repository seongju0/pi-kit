---
name: implement
description: Implement and verify an approved specification or sufficiently explicit change request. Use when asked to build a change, implement the plan, or implement a feature with settled behavior and approach. Does not automatically run the full delivery workflow or authorize publication.
---

# Implement

Build and verify the agreed change. A clear request or settled conversation is enough; a ready spec alone isn't permission. Don't automatically start planning, another session, delivery or publication.

Read [Shared code-change guidance](../engineering/code-changes.md) first.

## 1. Check the real flow

Read project instructions, context, affected code and tests. Confirm worktree, caller behavior, constraints, permissions, checks and stop condition before editing.

For stacks, read [Stack foundations](references/stack-foundations.md) and `gh-stack`; establish tracking and worktree ownership before changing layers or history.

## 2. Stay within scope

Follow the spec's order and locations. Choose routine details. Fix confirmed gaps in agreed behavior and improve clarity at the existing owner. For consequential structure, read [Codebase Design](../engineering/codebase-design.md); preserve caller contracts and responsibilities.

**Pause the affected work** and show the caller sequence when:

- Live code or safety constraints conflict with the spec, or a critical choice is missing.
- A write breaks a consumer invariant or a shared change breaks a caller.
- A mechanism contradicts an exclusion or only supports another unnecessary mechanism.
- A new guarantee or redesign needs agreement. Never waive required safeguards.

## 3. Verify

Read [Tests](../engineering/tests.md) and [Mocking](../engineering/mocking.md) before test changes or audits and whenever there's no agreed test plan.

- Follow the plan. Before expanding it, show the missed regression and smallest correction. Existing coverage can suffice.
- Audit every changed test for distinct protection. Consolidate duplicates and fix stubs that bypass the claim.
- **Read it as a maintainer**, including delegated changes. Improve only the touched path without changing behavior. Follow the main sequence. Simplify names, nesting, reshaping, branches and indirection. Extract or inline as helpful. Recheck necessity. Passing tests replace neither this pass nor independent review.
- Run relevant checks and inspect delegated results. Distinguish evidence from assumptions.

## 4. Report and stop

Return changes, commands/results, gaps and blockers. Summarize test files/scenarios added or removed and why internal stubs remain.

Under Deliver, return one complete stage report through the harness. Core children follow [Herdr delegation](../herdr/references/delegation.md): write the assigned report, then send `Delegated report:` with outcome/path to the explicit parent. No automatic capture or duplicate summary. Report parent-only work as such.
