---
name: plan
description: Settle an approach and produce a codebase-verified, implementation-ready plan. Use when asked to plan or design a software change, settle a technical approach, or make it ready for implementation. Stops at the specification; does not automatically implement or deliver.
---

# Plan

Write a spec a smaller model can implement in a fresh session without guessing product behavior or architecture. Start from a request, settled conversation or research. Stop before implementation.

- Read [Shared code-change guidance](../engineering/code-changes.md) and check [who plans](../engineering/model-selection.md) first.
- Investigate missing evidence as part of planning. For delegated planning or an independent check of competing approaches, ownership boundaries or irreversible effects, follow [Planning collaboration](references/collaboration.md). A delegated planner is a leaf.

## 1. Agree the direction

Read relevant research and primary sources, not just summaries. Investigate only material gaps. Separate facts from assumptions.

Give a short checkpoint:

- **Outcome:** Who benefits and how will we know?
- **Whole before parts:** Trace one real operation. What varies? Who owns decisions, data and effects?
- **Boundaries:** Scope, exclusions and accepted trade-offs.
- **Questions:** Up to three material flow questions, each with a default.
- **Tracer bullets:** For larger work, order thin, reviewable slices by dependency. Each should deliver a useful result.

Restate settled direction briefly and proceed. Compare alternatives only for real trade-offs; recommend one. **Pause for agreement** before resolving choices that materially change behavior, scope or safety.

## 2. Check callers and ownership

Read project guidance, affected code and tests. Verify research claims, consumers, locations, interfaces and test commands. Prefer existing behavior, helpers, platform features and installed dependencies.

- For substantial module/service work or consequential structure, read [Codebase Design](../engineering/codebase-design.md). Sketch the public operation, actual variation, outcomes, responsibility owners, writes, transactions and external effects using native patterns.
- For React, read `vercel-react-best-practices`; add `vercel-composition-patterns` for component APIs or architecture.

## 3. Record what stays out

Challenge each mechanism, including review suggestions. Name significant **considered-but-omitted** options briefly. Get agreement before adding material hardening. Preserve required safeguards even on rare paths.

## 4. Write the implementation steps

Include objective, current and intended behavior, decisions, exclusions, repository/worktree, sources and permissions. For each substantial step:

- Name exact files and symbols to change, reuse or preserve. Mark proposed additions.
- Specify caller connections, inputs, outputs, types, state transitions, validation, invariants and failure branches. Tie guards, recovery and storage to unmet needs.
- Give dependencies, completion criteria and the test scenario proving the result.
- Where a rule is easy to misread, show a concrete input and expected output or state change. Include what must **not** happen on the relevant failure path. Point to an existing implementation to follow when the pattern matters.

Address concurrency, cancellation, retries, compatibility and migrations where relevant. Name the specific caller or failure instead of “update callers” or “handle errors.” Settle semantics and structure; leave routine syntax and helper choices to implementation.

## 5. Test plan

Read [Tests](../engineering/tests.md) and [Mocking](../engineering/mocking.md). Plan once across the flow, not per class.

- Name each spec, setup, trigger, expected outcome/readback and regression. Exercise changed consumers and materially different actors or versions.
- Identify real and stubbed boundaries, browser vs backend coverage and optional same-run capture.
- Prefer extending retained coverage. Name deliberate omissions, redundant tests and retained or replacement protection before consolidation.
- Separate commands, prerequisites and remaining manual checks.

## 6. Return the plan and stop

**Ready for implementation** means critical choices and locations are verified, not approved for execution. Otherwise mark **blocked** and name the missing decision or evidence. A flow question blocks only if its answer changes the core design. Otherwise state the default and omit extra handling.

**Check the handoff from a fresh session.** Walk each step using only the plan and its linked sources. Could the implementer choose between two materially different behaviors and still appear to follow it? Resolve that choice or mark the affected step blocked. Include the reasons for non-obvious constraints so the implementer knows what not to simplify away.

End with agreed direction, order, commands and expected results, prohibited changes (including omitted safeguards and unplanned tests), report requirements and stop condition.

Present in chat unless directed otherwise. Delegated planners return the full spec, evidence and open decisions to the assigning agent through the agreed channel.

The standalone owner or parent preserves substantive specs, including useful blocked drafts, without replacing approved direction:

- Follow host rules. Update or create the attached owner's design document. Disclose failed writes; don't silently change homes.
- Only when genuinely unattached, use a unique task directory under `/tmp` and explain its temporary lifetime.

Preliminary questions need no artifact. Chat alone isn't preservation. Saving grants neither promotion nor implementation.
