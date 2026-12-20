# Mermaid in herdr-chat

Native chat uses theme-colored SVG, not Pi terminal art. No styling extension needed. These observations cover **beautiful-mermaid 1.1.3**, not every installation.

- Basic flowcharts, sequences, states, class, ER and XY charts produced SVG. `pie`, `gantt` and `mindmap` returned source with an error.
- Close fences. While streaming, open fences stay source; closed ones can render. Completion can render an unterminated fence.
- Compare labels and branches with source. Unknown sequence statements, an unclosed `alt` frame and a one-line state note disappeared silently. Balance blocks. Never rely on notes alone for guards or effects.
- Sequence messages retained raw semicolons and displayed `#59;` literally. A sequence `<br/>` produced text spans. Don't assume broader HTML, browser CSS, external fonts or initialization support.

ASCII or source fallback with errors can reflect renderer limits, not invalid syntax. Check readability at actual pane width. Images fit the column with a 640-logical-pixel height cap. Host tests establish generation and fallback, not appearance or operation of source, copy and enlargement controls.

For comparisons, changes or trends, consider `render_visual` when available and clearer. Labels are literal text. Bars require nonnegative values; sparklines can cross zero. Supply self-contained equivalents outside chat.
