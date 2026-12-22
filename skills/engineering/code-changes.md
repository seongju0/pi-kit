# Shared code-change guidance

Use across stages. The active skill owns approvals, workflow and reporting. For telemetry, error reporting or health monitors, read [Observability](observability.md) before choosing signals or owners.

Choose skills by the outcome, not a fixed sequence. Investigate unknown contracts while planning; use Research alone when the requested result is evidence. Plan when alternatives change behavior, ownership or trade-offs. Implement directly when behavior, approach and checks are settled. Review is read-only. Only an explicit delivery request invokes Deliver’s publication scope. Follow [delegation](delegation.md) when splitting work.

## Whole before parts

Trace one supported operation from caller through decisions, writes and external effects to the final consumer. What must still be true there?

- Check existing readers when adding writers, actors, clients or versions. Successful writes can still break downstream decisions.
- Follow meaningful alternatives, retries and partial failures. Check how rules compose, not just each rule alone.
- Use the project's language and conventions. Inspect representative callers and affected contracts, not every unrelated call site.

## Make complexity earn its place

Make the smallest complete change at the existing owner. Avoid unrelated cleanup, parallel architectures and duplicate protections.

Before adding a guard, lock, retry, storage or abstraction, show the practical failure: **what triggers it, how plausible it is, what breaks and why current protection falls short**. State uncertainty. A citation, artificial test state or conceivable race alone isn't a requirement.

**Trust established contracts.** Validate at trust boundaries and where business invariants must hold. Don't recheck types, shapes or values the caller, framework or earlier validation already guarantees. Let unexpected programming errors surface rather than silently accommodating unsupported states. Internal data isn't automatically trusted: persisted records and queued messages may come from older or independently evolving producers.

A rare supported path still counts. Always protect authorization, trust-boundary input validation, privacy/PHI, money and data integrity on real paths. UI checks aren't enforcement.

**Readability is a separate case.** Show the current reasoning or maintenance burden and a clearer alternative. Better names, simpler control flow, extraction or inlining need no invented production incident.

**Name things plainly.** Use familiar words from the domain and codebase. Name variables and classes for what they represent, and methods and functions for what they do. Read the name where it’s used. Prefer a few extra words over a short or clever name that makes the reader guess. Drop words the surrounding code already makes clear.

## Principles are questions, not verdicts

- **KISS:** What's the simplest complete solution a maintainer can follow?
- **YAGNI:** Which current need justifies this flexibility? Don't discard existing consumers, safeguards or useful checks.
- **DRY:** Is this one rule that must change together, or just similar syntax? Share the rule, not unrelated workflows behind a switch.
- **SOLID:** Which responsibility, caller contract or dependency causes trouble today? See [Codebase Design](codebase-design.md), not an interface quota.
- **Be pragmatic:** Weigh user impact and likelihood against implementation and upkeep. Never trade correctness or safety for convenience. Reconsider fixes that need more exceptions.

## Respect the agreement

Preserve scope, exclusions and trade-offs. Surface conflicts with existing guarantees even when the spec says otherwise. Correct agreed behavior at its owner; don't reopen settled decisions.

Ask before expanding scope with material hardening, new guarantees, policies, recovery, storage or architecture. Explain costs and benefits. Neither a principle nor a safety label grants permission.

Spec conformance and worker confidence aren't verification. Separate inspection, reported results, executed checks and assumptions. State what remains unverified. Follow stage triggers for [Tests](tests.md) and [Mocking](mocking.md).
