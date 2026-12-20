# Mermaid in Pi's terminal UI

Not herdr-chat, even with Pi behind it. No styling extension needed. Recorded with **Pi 1.7.0 / lovely-mermaid 0.3.3**; other versions may differ.

- Fence `mermaid` outside lists and blockquotes.
- Unsupported syntax, warnings or overflow can leave source, even after streaming art. Preserve warnings. Use content-width diagnostics; shorten or split without losing conditions.
- Raw semicolons and `#59;` split sequence messages. Use commas if equivalent. Double quotes around the whole label protect semicolons but remain visible.
- Basic states render; notes can disappear silently. Keep guards and effects in labels or prose.

From Pi Kit, `npm test` includes `tests/mermaid.test.mjs`. Component checks don't prove live pane or native-chat appearance.
