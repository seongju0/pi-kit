---
name: deliver
description: "Deliver an approved specification or sufficiently explicit change end to end. Use when the user asks to deliver a change, deliver a finalized implementation plan, or take it through implementation, independent review and a draft PR. Honor requested worktree instructions and report completion or blockers. An explicit delivery request authorizes scoped implementation, commit, push and draft-PR creation, subject to repository rules and user restrictions; not merge, deploy or flag enablement."
---

# Deliver

**The coordinating agent owns decisions, integration, verification and publication.** Never delegate Deliver itself.

Accept direction → implement → independently review → resolve findings → publish draft → audit and report.

An explicit delivery request such as “deliver this plan” authorizes scoped implementation, review, remediation, commits, push and a draft PR. Loading or mentioning Deliver doesn't. Honor narrower instructions and repository rules. Protect credentials, data and unrelated work. No unrelated staging, force-push, merge, deploy, flag changes or tracker edits without separate authority.

Read [Shared code-change guidance](../engineering/code-changes.md) first.

## How to run the stages

On stage entry, parent and child read the linked skill fully and follow its reference triggers. Prefer advertised absolute paths, otherwise sibling links. Report missing prerequisites; don't invent guidance.

Follow [Delegation](../engineering/delegation.md) and the active environment’s launch rules. Honor explicit reviewer and model choices. Workers report to their immediate parent. Only the authorized review coordinator chooses specialist passes; the host determines who launches them. Never substitute self-review for independent review.

## 1. Accept the approach

Read the request, spec, project guidance, code and tests. Confirm outcome, flow, exclusions, trade-offs, dependencies, checks and permissions.

- Stay in the current session/worktree unless requested otherwise. For new worktrees, follow project setup, refresh and verify the base and choose an unused branch/path. Never reset or take another checkout.
- For stacks, read [Stack foundations](../implement/references/stack-foundations.md) and `gh-stack`. Verify tracking, base and worktree owners before implementation. Include them in assignments; serialize stack changes across the clone.
- Establish [grounding](#grounding-and-handoffs) before assigning work. If behavior or ownership is unsettled, use [Plan](../plan/SKILL.md) to resolve it. Reuse an accepted plan rather than repeating research.
- **Verify supplied and delegated specs alike.** Trace live callers, challenge mechanisms and settle behavior, locations, exclusions and checks. Ask the user about material ambiguity or unsafe prerequisites. Otherwise retain settled defaults and omit extras.
- For consequential structure, read [Codebase Design](../engineering/codebase-design.md). Carry caller contracts, owners, effects and trade-offs through implementation and review.

## 2. Implement and verify

Use the environment’s implementation model for the actual edits under [Implement](../implement/SKILL.md). Before work starts, give the implementer a self-contained plan: exact files and symbols, ordered changes, caller behavior, exclusions, checks with expected results and when to stop. Reuse the verified spec; fill gaps rather than making the builder infer decisions from conversation history. Split work only across separate write owners with independent checks.

Before review, the parent:

- Inspects the integrated diff, test delta and spec conflicts against applicable shared guidance. Resolve out-of-scope hardening.
- Runs or independently confirms relevant checks, including affected retained acceptance specs before publication, even for shared copy or components. Distinguish actual results, mocked coverage and separately authorized live checks.
- Protects shared resources. No concurrent writers to the same files, competing branch operations or concurrent children on shared databases. Never let children independently reset, migrate or seed shared data. Preserve external mocks. If isolation is unsafe, stop. Don't switch to shared or real data.

## 3. Independent review

Read [Review](../review/SKILL.md) and [Review orchestration](../review/references/orchestration.md). Assign a fresh coordinator the exact integrated source, including task-owned dirty and untracked content.

Choose a reviewer who did not implement the change. Authorize at most four sequential leaves for distinct risks identified by Review. No further nesting. All review is read-only: no fixes, publication, external writes or shared-runtime commands.

Review owns depth, source stability, early stop, synthesis and leaf cleanup. The parent reads the integrated assessment and relevant supporting evidence. Verify consequential claims, whole-flow and perspective coverage on the accepted source. Never treat incomplete coverage as clean. Clean up the coordinator after acceptance.

## 4. Resolve findings

- Assess confirmed defects **and** actionable clarity improvements even when review finds no bugs. Accept fixes to agreed behavior at its owner and justified behavior-preserving improvements. Record decisions and evidence for declines. No fixes is valid.
- Resolve consequential questions from code or qualify the verdict. Preserve distinct regression coverage and required safeguards. A confirmed defect remains one even if the remedy needs a decision.
- Escalate new behavior, guarantees, policies or scope conflicts. Raise material trade-offs when recommending them, not as hypothetical extras.
- Send accepted fixes to the same implementation model with the exact corrections, evidence and checks. Follow [Implement](../implement/SKILL.md). Keep the independent reviewer out of implementation.

Rerun affected checks. Default to one review round. For material behavior, security or architectural changes, request [focused re-review](../review/references/orchestration.md#integrated-judgment-and-re-review) on the selected route/model. Complete missing or invalidated coverage. Inspect final diff and generated outputs; disclose meaningful post-review changes.

**Stop rather than cycle** on unresolved remediation or product decisions. For a known correctness/security defect or failed required check, resolve it or ask whether an explicitly incomplete draft is wanted. Disclose unavailable checks. A PR doesn't certify CI.

## 5. Publish and audit the draft

After verification, follow [Draft PR](../draft-pr/SKILL.md) with the final scope, base, checks, dispositions and scoped commit/push/draft permission. Keep one owner for Git and publication.

- Require project commit/PR guidance and stack tooling. Check task-only changes before staging. No implementation edits or changes to another owner's stack.
- Follow Draft PR's existing-PR, metadata/state and saved-result rules. **Lost or failed response? Inspect remote state before retrying.**
- Require URL, base/head IDs, final title/body and receipts. Read the diff first. Audit the actual saved PR against Draft PR's Final check, repository requirements, intended base/state and verification claims. Matching text alone isn't enough.
- Resolve publication errors within scope and recheck the remote result.

## 6. Report and stop

Verify the PR exists and targets the intended base. Give URL, draft state, outcome, boundaries, results vs suggested manual checks, material gaps, fixed/declined findings with reasons and remaining risks.

If blocked, report what's needed, not completion. Don't wait indefinitely for CI or the user. Notify externally only on request. Don't start another slice.

## Grounding and handoffs

**One durable owner.** Follow the project’s memory and tracking policy. The parent preserves consequential decisions in the existing project or design, linking evidence. Don’t start a parallel ledger or checkpoint just for changing stages.

**Each assignment:** distinguish project identity, canonical design, required full reads and report paths from temporary worktree, exact base/revision/content, resource leases, permissions and stop condition. Supply flow, accepted decisions, exclusions, consequential unsaved changes and bounded source material if readers are unavailable. Saved permissions never renew authority. Keep temporary coordination outside the repo. Never store credentials, PHI or sensitive payloads.

**Tracking declined or unavailable:** disclose it. Use one task-specific `handoff.md` outside the repo in an existing artifact location or unique temporary directory. Include objective, flow, decisions, trade-offs, exclusions, worktree, stage, revisions, permissions, spec/report links, dispositions, blockers and next action. Temporary files aren't durable.

### Reports and recovery

- Require relevant grounding and full prior reports as needed. Preserve existing stage, research and QA reporting contracts. Include files, revision scope, decisions, open issues and commands/results.
- Agree on a return channel before launch. A notification is not the full report.
- Parent reads complete reports and verifies consequential claims before acceptance. Idle, exit and notifications aren't acceptance. Clean up finite owned children. Label parent-only work honestly.
- After interruption or compaction, reconcile current grounding, reports, worktree and remote state. Never replay edits or publication from lost context.

A fresh parent session requires an explicit user request. Use the environment’s session controls, not stage delegation. Supply the agreed scope, current permissions and instructions to follow Deliver.
