# Codebase design

Use the project's domain and framework conventions. Improve the supported operation within scope; this guide doesn't authorize a redesign.

## Deep modules

A deep module hides useful complexity behind a simple contract. Judge a function, class or package by **what callers no longer have to know**, not its size.

- Let one operation own shared policy, ordering and failure interpretation. Compose real variation there instead of teaching a shared component every caller's workflow.
- Keep different permissions, lifecycles and responsibilities separate. Apply shared decisions at every enforcement boundary; still validate inputs and authorization. Rejecting malformed input doesn't mean supporting every valid combination.
- Hide mechanics, not effects. Make inputs, results, invariants, configuration, ordering, failures, writes, transactions, external calls and material performance or access constraints clear. Prefer explicit results over hidden mutation.

## Read it as a maintainer

- **Across modules:** Trace a rule change. Can its owner change and verify it locally, without coordinating several callers or creating a catch-all service?
- **Inside the operation:** Can you follow the main sequence? Use precise names, cohesive helpers and direct conditions. Remove needless branches, reshaping and indirection. Extract or inline, whichever reads better.
- **Validation:** Does this check enforce a necessary invariant, or repeat a guarantee the caller already provides?

Good boundaries don't excuse confusing methods. Tidy methods don't prove sound ownership.

**Deletion test:** Would removing this layer remove complexity or scatter it across callers? Even a thin wrapper can protect a contract or isolate an effect.

## Test seams

A seam lets you substitute behavior; an adapter supplies it. Introduce a boundary for actual variation, an effect, a meaningful contract or a distinct responsibility. Don't require two implementations, a fake or a particular injection pattern.

- Exercise real in-process collaborators. Use existing isolated infrastructure fixtures when persistence or filesystem semantics matter.
- Keep domain decisions with the owning service. Isolate third-party calls where useful and stub external effects locally. A transport stub proves neither remote behavior nor cross-service persistence.
- Test outcomes through the meaningful interface. Before consolidating suites, name retained or replacement protection. Follow stage triggers for [Tests](tests.md) and [Mocking](mocking.md).

## Design it twice when the choice matters

For an unresolved consequential interface, sketch a materially different alternative. Show a small caller example. Compare ownership, caller burden, change locality, seams and verification; recommend the simplest fit and explain the trade-off.

A brief comparison may suffice. Don't reopen accepted choices, invent requirements or mandate a separate document or agent panel. Use [delegation](delegation.md) to challenge a named assumption or compare independent alternatives within the caller’s permissions.
