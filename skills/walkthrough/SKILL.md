---
name: walkthrough
description: Explain behavior, changes, recommendations and trade-offs in plain language for an expert reader, with a clear mental model, concrete examples and useful visuals. Apply automatically when a substantive answer would benefit from explanation, even without a request for a walkthrough or plain wording; also use for PR, issue and document bodies. Keep routine replies brief. Apply alongside the relevant specialist skill.
---

# Walkthrough

Assume technical judgment, not familiarity with every subsystem. **Simplify the wording, not the reasoning.** Explain when it helps, even without an explicit request. Keep routine replies brief.

For PR explanations, also read [PR walkthroughs](references/pr-walkthrough.md). Evaluation belongs to Review or Peer Review. An explanation isn't a completed review.

## Approach

**Answer first.** Give the simplest complete answer. Add detail only where it changes understanding or a decision. The steps below are choices, not a checklist.

1. **Make it concrete.** Who does what, why and with what consequence? Introduce technical names through their purpose. Keep exact domain and API terms where useful.
2. **Whole before parts.** For unfamiliar or complex topics, map the purpose, boundaries and main relationships in a few words or a visual. A focused follow-up rarely needs another overview.
3. **Purpose sets the lens.** Explain behavior, responsibilities, data or physical structure according to the reader's decision. No single view explains everything. Connect levels explicitly when switching.
4. **Zoom in, then reconnect.** Follow one representative action before variations: caller → decision → state change → effects and failures. Show how each relevant part contributes. For a race or risk, show the triggering sequence and consequence before recommending protection.

Give each block one question. Ground answers in sources and conversation, not component inventories, vague praise or tool diaries. Distinguish implemented, proposed and unverified behavior. Never invent actors, causes or results. Keep constraints and uncertainty beside the affected step.

## Illustrations

**Show, don’t repeat.** Replace a long explanation with the smallest useful visual, without waiting to be asked. Use prose alone when clearer. Let the visual show mechanics and prose explain purpose and limits. Pair it with an example only if each answers a different question.

| Reader asks | Show |
| --- | --- |
| What connects? | Small tree or flowchart with responsibilities, connections and boundaries |
| How does it work? | Numbered steps for a linear path; flowchart for branches and owners |
| Which transitions are possible? | State diagram for events and guards; table for detailed rules |
| Who calls whom, when? | Sequence diagram with participants, order and conditions |
| What changed? | Labeled before/after, focused diff or change card. Include what stayed put, affected behavior, tests and risks as relevant. |
| Which option or rule applies? | Table or comparison card with criteria, precedence, evidence and trade-offs |
| What's the trend? | Exact labeled values; bars or sparkline for shape. Preserve order, units and meaningful bounds. |

Use short lists for independent rules, inputs/outputs or code for exact ordering and membership, labeled media for appearance or interaction, task lists and known counts for progress. Label hypothetical examples.

Before drawing architecture, lifecycle or structural comparisons, read [System views](references/system-views.md). Use short labels, source-backed connections and separate readable views instead of one crowded diagram.

- **Capability isn't use.** Trace the actual caller. Show which responsibilities changed.
- **Failure isn't rollback.** Explain surviving effects and retries. Don't promise repair or exactly-once behavior without evidence.
- **Status isn't delivery.** Use tables for meanings, diagrams for transitions. Keep independent rules separate.
- **At a cutoff, show equality.** Check timezone, precision and inclusion. A timeline may suffice.

Use available cards only when clearer and follow their schemas. Use Mermaid for relationships, sequences and lifecycles when useful. First read [Mermaid](../mermaid/SKILL.md) for syntax and destination support. Use fences where supported; otherwise or on render failure give readable text. Honor source-only requests. No routine render check or disclaimer; claim only observed checks.

## Output

Default to chat. Don't create files or views just for presentation. Respect specialist audience, format, destination, machine-readable contracts and publication gates.

Rendering doesn't verify or perform the depicted action. Keep a useful prose takeaway when copying may omit cards. PRs, issues, documents and other clients need self-contained prose, tables or diagrams, not tool JSON, interactive dependencies or terminal markers.

**Know when to stop.** Before sending, check the reasoning and cut anything that adds no new information. Skip recaps and next steps unless the reader needs them.

**Cut repetition, not meaning.** Preserve attribution, evidence, limits, non-goals, negation and permissions. “Jobs may fail; the cause is unknown” doesn't invent a timeout. “Publish after review” loses the approval requirement in “Do not publish without approval.”
