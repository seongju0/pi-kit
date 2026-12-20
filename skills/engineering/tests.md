# Tests

**What could break while this still passes?** Choose distinct regression protection, not test volume. Honor project checks and constraints; surface conflicts. Follow the stage's planning, audit and reporting rules.

## Test behavior, not wiring

- Enter through a real caller. Use realistic inputs and independently known expectations. Check results, effects and persisted readback; exercise downstream consumers when their decisions change.
- Cover representative success, meaningful failures, authorization, transactions and retries. Include actors, clients and versions where semantics differ. Preserve rollback, partial effects, privacy, wrong-actor and data-integrity protections.
- Assert order, counts or timing only when consequential. Several assertions can prove one outcome. Don't copy implementation logic or test harmless refactoring.

## Earn each scenario

Name the behavior and plausible regression each changed test catches that cheaper retained coverage misses. No new test is fine when existing coverage suffices.

- Extend existing scenarios first. Merge or delete only after naming retained or replacement coverage. Avoid duplicate layers, permutation matrices and heavy new harnesses.
- Prefer caller-level tests. Add focused internal tests when important logic is hard to exercise or diagnose there; size and coverage percentages alone aren't reasons.
- For substantial browser behavior, prefer an existing Playwright/system flow from navigation through effects. Keep backend contracts and detailed permutations in focused integration tests.
- Test logs, metrics or payload shapes only for an acceptance criterion or consequential consumer such as an alert or audit. A telemetry-only change can qualify.

## State the limits

Prefer repeatable caller checks to repeated manual work. Follow [Mocking](mocking.md) for substitutions. Report gaps; don't silently replace necessary browser, integration or production-specific checks. Real effects still need authorization.
