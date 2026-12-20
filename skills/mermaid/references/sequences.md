# Sequences

Show who exchanges messages and in what order. Arrows don't guarantee timing, synchronous transport, delivery or atomicity.

```mermaid
sequenceDiagram
    participant C as Caller
    participant S as Service
    C->>S: Save request
    alt Accepted
        S-->>C: Saved
    else Rejected
        S-->>C: Validation error
    end
```

- Declare only needed participants, in reading order. Use short IDs and meaningful names.
- Use `sender->>receiver: Label` for messages and `receiver-->>sender: Result` for dashed replies. Keep guards and outcomes visible in short single-line labels.
- Close every block. Use `alt` / `else` / `end` for exclusive outcomes and `opt` / `end` for optional steps. Keep independent conditions independent.
- Preserve order and effects across splits. Acknowledging processing doesn't confirm notification delivery.

## Diagnose missing text separately from overflow

An unquoted semicolon can split a message. Prefer “Recheck, then save” if equivalent. Preserve required literals. Standard Mermaid documents `#59;`, but embedded renderers differ on entities and quotes. Use the destination's tested convention.

Dropped statements change meaning. Keep source readable and isolate the smallest failing message or block. Fixing punctuation may not reduce width. Avoid HTML breaks or extra participants for wrapping unless supported and readable.

[Mermaid sequences](https://mermaid.js.org/syntax/sequenceDiagram.html), especially entity codes. [WH-2099's sequence reference](https://github.com/WH-2099/mermaid-skill/blob/982d9035231312c527197501a882cf6c8f4394cc/.claude/skills/mermaid/references/sequenceDiagram.md) also documents the semicolon trap; it does not establish compatibility with every renderer.
