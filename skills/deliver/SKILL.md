---
name: deliver
description: "Deliver an approved specification or sufficiently explicit change end to end. Use when the user asks to deliver a change, deliver a finalized implementation plan, or take it through implementation, independent review and a draft PR. Honor requested worktree instructions and report completion or blockers. An explicit delivery request authorizes scoped implementation, commit, push and draft-PR creation, subject to repository rules and user restrictions; not merge, deploy or flag enablement."
---

# Deliver

**Parent owns decisions, integration and verification.** Fresh children perform each applicable stage. Don't delegate Deliver itself.

Accept direction → implement → independently review → resolve findings → publish draft → audit and report.

An explicit delivery request such as “deliver this plan” authorizes scoped implementation, review, remediation, commits, push and a draft PR. Loading or mentioning Deliver doesn't. Honor narrower instructions and repository rules. Protect credentials, data and unrelated work. No unrelated staging, force-push, merge, deploy, flag changes or tracker edits without separate authority.

Read [Shared code-change guidance](../engineering/code-changes.md) first. If `workflow` is available, read [workflow progress](../engineering/workflow-progress.md) on start or resume.

## How to run the stages

On stage entry, parent and child read the linked skill fully and follow its reference triggers. Prefer advertised absolute paths, otherwise sibling links. Report missing prerequisites; don't invent guidance.

- Use a fresh child even for small stages. Children report to their immediate parent and never launch the next stage. Only a review coordinator may launch explicitly authorized specialist leaves.
- In Pi, read [Herdr](../herdr/SKILL.md) and [Parent-owned chat children](../herdr/references/delegation.md) fully. A missing `HC_TERMINAL_ID`, Core, template or launcher blocks delegated Pi stages, including plain Pi outside Herdr. An unavailable model blocks its stage. No silent substitution, independent handoff, research launcher or parent-only fallback.
- Outside Pi, use supported coding children. If unavailable, work in the parent, label review parent-only and ask before publishing when required independent review is missing. This fallback does not apply to Pi.

### Pi delivery stage defaults

| Stage | Default |
| --- | --- |
| Plan when needed | [Plan's collaboration policy](../plan/references/collaboration.md#pi-planning-model-and-launch) |
| Implement and remediation | `openai-codex/gpt-6.1-sol` |
| Review, specialists and focused re-review | [Review's launch policy](../review/references/orchestration.md#pi-reviewer-models-and-launch) |
| Draft PR and publication corrections | For publication, observe and explicitly pass the parent's current physical model |

An explicit user model/reviewer override wins for the requested stage. Pass exact physical `provider/model` via Core/chat, never aliases or assumed inheritance. Require observed model/thinking where available; selection isn't proof.

Pass explicit AGY review overrides through Review for coordinator and authorized passes. Follow [AGY review](../agy-review/SKILL.md) setup, startup permissions and reporting, not the Pi preset. Read-only isn't sandboxing.

## 1. Accept the approach

Read the request, spec, project guidance, code and tests. Confirm outcome, flow, exclusions, trade-offs, dependencies, checks and permissions.

- Stay in the current session/worktree unless requested otherwise. For new worktrees, follow project setup, refresh and verify the base and choose an unused branch/path. Never reset or take another checkout.
- For stacks, read [Stack foundations](../implement/references/stack-foundations.md) and `gh-stack`. Verify tracking, base and worktree owners before implementation. Include them in assignments; serialize stack changes across the clone.
- Establish [grounding](#grounding-and-handoffs) before launching. For rough input, delegate the checkpoint and spec to [Plan](../plan/SKILL.md). Reuse that planner for revisions within this stage only.
- **Verify supplied and delegated specs alike.** Trace live callers, challenge mechanisms and settle behavior, locations, exclusions and checks. Ask the user about material ambiguity or unsafe prerequisites. Otherwise retain settled defaults and omit extras.
- For consequential structure, read [Codebase Design](../engineering/codebase-design.md). Carry caller contracts, owners, effects and trade-offs through implementation and review.

## 2. Implement and verify

Assign [Implement](../implement/SKILL.md) the accepted scope. Before review, the parent:

- Inspects the integrated diff, test delta and spec conflicts against applicable shared guidance. Resolve out-of-scope hardening.
- Runs or independently confirms relevant checks, including affected retained acceptance specs before publication, even for shared copy or components. Distinguish actual results, mocked coverage and separately authorized live checks.
- Protects shared resources. No concurrent writers to the same files, competing branch operations or concurrent children on shared databases. Never let children independently reset, migrate or seed shared data. Preserve external mocks. If isolation is unsafe, stop. Don't switch to shared or real data.

## 3. Independent review

Read [Review](../review/SKILL.md) and [Review orchestration](../review/references/orchestration.md). Assign a fresh coordinator the exact integrated source, including task-owned dirty and untracked content.

Explicitly assign the coordinator role and permission for at most four sequential specialist leaves. No further nesting. For small changes the coordinator reviews directly. All review is read-only: no fixes, publication, external writes or shared-runtime commands.

Review owns depth, source stability, early stop, synthesis and leaf cleanup. The parent reads the integrated assessment and relevant supporting evidence. Verify consequential claims, whole-flow and perspective coverage on the accepted source. Never treat incomplete coverage as clean. Clean up the coordinator after acceptance.

## 4. Resolve findings

- Assess confirmed defects **and** actionable clarity improvements even when review finds no bugs. Accept fixes to agreed behavior at its owner and justified behavior-preserving improvements. Record decisions and evidence for declines. No fixes is valid.
- Resolve consequential questions from code or qualify the verdict. Preserve distinct regression coverage and required safeguards. A confirmed defect remains one even if the remedy needs a decision.
- Escalate new behavior, guarantees, policies or scope conflicts. Raise material trade-offs when recommending them, not as hypothetical extras.
- Only for accepted fixes, assign a fresh [Implement](../implement/SKILL.md) child the spec, reports and exact corrections. Never reuse the implementer or reviewer.

Rerun affected checks. Default to one review round. For material behavior, security or architectural changes, request [focused re-review](../review/references/orchestration.md#integrated-judgment-and-re-review) on the selected route/model. Complete missing or invalidated coverage. Inspect final diff and generated outputs; disclose meaningful post-review changes.

**Stop rather than cycle** on unresolved remediation or product decisions. For a known correctness/security defect or failed required check, resolve it or ask whether an explicitly incomplete draft is wanted. Disclose unavailable checks. A PR doesn't certify CI.

## 5. Publish and audit the draft

After verification, give a fresh [Draft PR](../draft-pr/SKILL.md) child the final scope, base, checks, dispositions and scoped commit/push/draft permission.

- Require project commit/PR guidance and stack tooling. Check task-only changes before staging. No implementation edits or changes to another owner's stack.
- Follow Draft PR's existing-PR, metadata/state and saved-result rules. **Lost or failed response? Inspect remote state before retrying.**
- Require URL, base/head IDs, final title/body and receipts. Read the diff first. Audit the actual saved PR against Draft PR's Final check, repository requirements, intended base/state and verification claims. Matching text alone isn't enough.
- Record publication errors, delegate corrections to a fresh narrowly scoped PR child and recheck.

## 6. Report and stop

Verify the PR exists and targets the intended base. Give URL, draft state, outcome, boundaries, results vs suggested manual checks, material gaps, fixed/declined findings with reasons and remaining risks.

If blocked, report what's needed, not completion. Don't wait indefinitely for CI or the user. Notify externally only on request. Don't start another slice.

## Grounding and handoffs

**One durable owner.** Follow Context rules. Parent curates consequential conclusions in the owning project and design, linking native evidence. No parallel ledger, project per stage or checkpoint just for changing stages.

**Each assignment:** distinguish project ID, canonical design, required full reads and report paths from temporary worktree, exact base/revision/content, resource leases, permissions and stop condition. Supply flow, accepted decisions, exclusions, consequential unsaved changes and bounded source material if readers are unavailable. Saved permissions never renew authority. Keep temporary coordination outside the repo. Never store credentials, PHI or sensitive payloads.

**Tracking declined or unavailable:** disclose it. Use one task-specific `handoff.md` outside the repo in an existing artifact location or unique temporary directory. Include objective, flow, decisions, trade-offs, exclusions, worktree, stage, revisions, permissions, spec/report links, dispositions, blockers and next action. A missing project-ID parameter isn't enough. Temporary files aren't durable.

### Reports and recovery

- Require relevant grounding and full prior reports as needed. Preserve existing stage, research and QA reporting contracts. Include files, revision scope, decisions, open issues and commands/results.
- For Core children, assign one private full report path and verified parent address before launch. Require `hc send` with `Delegated report:` and outcome/path. No duplicate summary or assumed archive.
- Parent reads complete reports and verifies consequential claims before acceptance. Idle, exit and notifications aren't acceptance. Clean up finite owned children. Label non-Pi parent-only work honestly.
- After interruption or compaction, reconcile current grounding, reports, worktree and remote state. Never replay edits or publication from lost context.

A fresh parent session requires a user request. Use the harness's independent handoff with instructions to follow Deliver, not stage delegation.
