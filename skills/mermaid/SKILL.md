---
name: mermaid
description: Author or repair Mermaid diagrams once Mermaid is selected or explicitly requested, including flowcharts, sequences, state diagrams and syntax or layout failures. Use walkthrough to choose the representation for an explanation; this skill handles the chosen diagram, not general visualization selection.
---

# Mermaid

**Preserve the model, not the layout.** Shorten labels or split views. Never drop a branch, condition, relationship or effect to make a diagram fit.

## Author or repair

1. Identify the question, actual behavior and destination. For failures, inspect the block and diagnostics before assuming syntax, support or width problems.
2. Read the matching guide before drawing or repairing:
   - [Flowcharts](references/flowcharts.md): connections, workflows and decisions.
   - [Sequences](references/sequences.md): ordered exchanges and alternatives.
   - [States](references/states.md): lifecycle transitions, not software versions.

   Examples are hypothetical. For other types, verify syntax and destination support.
3. Keep each diagram focused. Use stable IDs, meaningful labels and explicit conditions. Prefer vertical flow unless breadth helps. Keep long explanations nearby. Split dense diagrams at meaningful boundaries, preserving order and connections.
4. Check declarations, arrows, labels and balanced blocks against the source. Parsing doesn't prove meaning.
5. Return fenced `mermaid` beside the explanation, or source alone on request. No files, exports or publication unless the workflow calls for them.

## Match the display, not the backend

For rendering failures or renderer-specific features, read only the relevant guide: [herdr-chat SVG](references/herdr-chat.md), [Pi terminal UI](references/pi-tui.md) or the other destination's own guidance. Don't transfer support, placement rules or workarounds between displays.

- Follow destination placement. Judge fit by rendered content width, not source length or shell columns. Use actual diagnostics; don't guess dimensions or treat targets as guarantees.
- No routine render check. Diagnose failures with the existing target renderer when available and authorized. Installing another engine doesn't establish compatibility.
- Preserve warnings. On failure or unsupported rendering, retain readable source and a text explanation. Claim visual verification only after seeing the completed display, not settings or streaming art.

## Adoption

Copy this directory including `references/`. Keep sibling [Walkthrough](../walkthrough/SKILL.md) for choosing and explaining views. This skill doesn't install a renderer.

Structure informed by [Softaworks](https://github.com/softaworks/agent-toolkit/blob/025dcd003b457880d4b541ad5c8b8d29bbb2e6a9/skills/mermaid-diagrams/SKILL.md) and [WH-2099](https://github.com/WH-2099/mermaid-skill/tree/982d9035231312c527197501a882cf6c8f4394cc). These are supporting sources, not a compatibility contract or instruction to install either package.
