# State diagrams

Use `stateDiagram-v2` for supported lifecycles. Walkthrough owns domain meaning and completeness.

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Submitted: submit [valid] / save
    Draft --> Draft: submit [invalid] / report
    Submitted --> [*]
```

- Use short stable IDs. Where supported, separate labels with `state "Display name" as ID`.
- Write one `Source --> Target: label` per line. Use self-transitions only when the event leaves the state unchanged, like invalid submission here.
- `event [guard] / effect` describes behavior; it doesn't enforce it. Keep labels simple. Avoid unquoted semicolons; quotes, entities and line breaks vary by renderer.
- Use `[*] --> State` for actual entry and `State --> [*]` only where this modeled lifecycle ends.

## Preserve conditions

Use composite states, choices, parallel regions or notes only when helpful and supported. Basic rendering doesn't establish feature support. Notes can disappear silently. Keep critical events, guards and effects in visible labels or adjacent prose.

On failure or unsupported displays, retain requested source. Explain with a transition table or explicitly labeled flowchart preserving states, guards and effects, not just the happy path.

[Mermaid state diagrams](https://mermaid.js.org/syntax/stateDiagram.html). Follow the destination's active support guidance.
