# Flowcharts

Show connections, workflows or decisions. For order alone, consider numbered steps.

```mermaid
flowchart TD
    R["Receive request"] --> V{"Valid?"}
    V -->|Yes| S["Save"]
    V -->|No| E["Return error"]
    S --> D["Return saved result"]
```

- Prefer `TD`; use `LR` when horizontal relationships help and fit.
- Give each node a stable ID separate from its label. Use rectangles for steps and diamonds for decisions. Label branches with actual conditions, including consequential equality or exclusions.
- Quote labels containing punctuation. Prefer plain labels when rich text isn't supported. Use one statement per line, not semicolon separators. Avoid reserved IDs like `end`.

## Architecture

Ordinary flowchart syntax works for maps. Label ambiguous arrows. Here each actor points to its operation's target:

```mermaid
flowchart TD
    API["API"] -->|publishes jobs| Q["Queue"]
    W["Worker"] -->|pulls jobs| Q
    W -->|writes results| DB["Store"]
```

The worker pulls; the diagram doesn't claim the queue pushes. Arrows show actual use, not capability or chronology. Start unstyled. Add supported `subgraph` boundaries only to clarify responsibility. Position, shape and color don't establish ownership.

For before/after, use separate blocks with explicit version headings, comparable IDs, names and direction. Label proposals. When splitting, carry shared names and connections across views.

**Trace each branch.** A skipped write must bypass the write node. Failure after a write doesn't imply rollback.

[Mermaid flowcharts](https://mermaid.js.org/syntax/flowchart.html). Follow the active destination's support limits.
