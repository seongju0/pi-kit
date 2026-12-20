---
name: review
description: Review code changes for correctness, regressions, conventions, maintainability and relevant performance issues. Use when asked to review a diff, review the implementation, or check code changes. Read-only; does not automatically fix findings or publish.
---

# Code Review

Read-only. Review the requested source; default to staged and unstaged changes against `HEAD`. Don't fix or publish.

Read [Shared code-change guidance](../engineering/code-changes.md) first. If `workflow` is available, read [workflow progress](../engineering/workflow-progress.md) on start or resume.

## 1. Establish intent and scope

Read the diff, surrounding code, spec, primary references and project guidance along changed paths. Verify intended behavior, exclusions and trade-offs against actual callers and consumers.

For React/Next, apply `vercel-react-best-practices`; add `vercel-composition-patterns` for component APIs or composition.

## 2. Whole before parts

This skill owns review orchestration and reviewer-model defaults. Owners and delegated coordinators read [Review orchestration](references/orchestration.md) for depth, model and handoffs. One reviewer covers small changes; substantial changes use four fresh sequential specialists. A delegated coordinator needs explicit bounded launch permission. Never nest coordinators.

**Leaves never launch agents.** Cover the assigned perspective or full review. Check source independently, challenge earlier reports, flag material issues outside focus without duplicating the audit. State remaining coverage.

Review in order. Each perspective matters, even when correctness looks good. These aren't scores or findings quotas.

1. **Context and design:** Map the operation, actors, variants, consumers and effects. Identify rule owners, caller contracts, change locality, framework patterns, writes, transactions and open questions. For substantial service/module or consequential structural work, read [Codebase Design](../engineering/codebase-design.md).
2. **Correctness and integration:** Check invariants, state changes, consumer decisions, authorization, privacy, input boundaries, compatibility, rollback and partial failures. Challenge unnecessary mechanisms and consequential queries, I/O or fan-out.
3. **Local implementation:** Read it as a maintainer. Can you follow the main sequence? Check names, helpers, conditions, outcomes, nesting, reshaping, duplication, scattered modes, indirection and meaningful computational waste. Consider both extracting and inlining.
4. **Tests and assurance:** Apply Test review to changed tests and relevant retained coverage, including earlier risks.

## 3. Separate defects from speculative extras

**Show the practical failure.** Name the caller sequence, likelihood and uncertainty. What breaks for whom? Which guarantee fails despite existing protection? What's the smallest justified correction or decision?

- Distinguish ordinary use, stale pages, retries, alternate callers and deliberately modified requests. A bypass alone doesn't prove normal-flow breakage. Required trust-boundary protections still apply.
- Apply the necessity test even to specified mechanisms. Don't revive accepted exclusions without a concrete conflict or turn hypothetical hardening into findings or questions.
- A present maintenance burden needs a clearer alternative, not an invented outage.

## 4. Test review

Read [Tests](../engineering/tests.md) and [Mocking](../engineering/mocking.md) even when no tests changed. Audit every changed test in the first review round.

- **What could break while this passes?** Check setup and assertions against caller and consumer outcomes. Identify behavior bypassed by internal stubs; mocks alone prove nothing about test quality.
- Name retained protection before merging or deleting. Redundant doesn't mean tautological.
- For missing coverage, name the plausible regression, affected consumer, existing gap and smallest catching assertion. Don't demand browser checks for backend-only behavior.
- Separate suite, schema and fault-injection evidence. State gaps without reflexively requesting manual end-to-end tests.

## 5. Report findings, questions and limits

Use repository severities. Otherwise: **Critical** for severe security, privacy, integrity or availability harm; **Major** for material workflow or invariant breakage; **Minor** for bounded correctness, usability or maintenance issues. Judge likelihood, consequence and mitigation, not diff size, missing tests alone or uncertainty about the fix.

- **Defects:** severity, `file:line`, impact and smallest correction or decision. A needed product decision doesn't erase a confirmed defect.
- **Design/readability:** `file:line`, present burden and behavior-preserving alternative. Show before/after code or a responsibility diagram for substantial changes; a direct replacement suffices for names or conditions.
- **Flow questions:** resolve from source where practical. Otherwise explain the sequence and stakes. Qualify affected verdicts; uncertainty alone isn't a defect or blocker.
- **Optional:** only evidence-backed benefits, explicitly nonblocking. No findings is valid.
- **Test review:** justified repairs, additions, consolidation, retained coverage and net file/scenario change. Otherwise say “no test changes recommended” or “no test changes to review.”
- **Limits:** reviewed scope, checks performed and material gaps. A clean patch isn't feature approval.

Specialists report only their scope; include Test review if assigned or a material test issue surfaced. Never mark unperformed passes clean. The parent verifies coverage, not votes.
