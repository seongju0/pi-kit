# Mocking

**Keep the claimed behavior real.** Use actual internal collaborators. Stub third-party HTTP, SDKs and genuine external effects at the boundary. Reuse existing [seams](codebase-design.md); don't add injection frameworks just for tests.

- **Internal stub?** Name the wrong outcome that could still pass if it bypasses a decision, write or orchestration step. A mock alone doesn't make a test tautological.
- **Owned remote service?** A transport stub can prove local handling, not remote behavior or cross-service persistence. Use isolated infrastructure fixtures when database, transaction or filesystem semantics matter.
- **Realistic substitute?** Model real responses and failures. Control clocks and randomness when relevant. Avoid copied logic, vacuous assertions and negative checks guaranteed by the stub.

Follow [Tests](tests.md). Report what's substituted, what the test proves and what needs separately authorized integration checks. A fake doesn't prove transport compatibility or vendor acceptance. Tests don't authorize live services or shared data. Report missing prerequisites rather than substituting an unsafe environment.
