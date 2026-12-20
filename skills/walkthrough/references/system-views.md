# Architecture, lifecycle and change views

Choose the reader's question before the notation. Examples are hypothetical.

## Architecture: what connects, and why?

- Pick one level: systems, services, components or deployment units. Zoom separately. Name responsibilities and relevant process, ownership or trust boundaries.
- Label ambiguous edges with verbs. **Worker → Queue: pulls jobs** tells us who initiates retrieval. Calls point to targets; returned data can travel the other way.
- Separate runtime calls, imports and deployment placement. Label any mix explicitly; color and proximity aren't enough.
- Verify producers and consumers. Omit or qualify uncertain connections. A map doesn't establish timing, delivery or atomicity. Use a sequence for one interaction.

## Lifecycle: what can this entity become?

Model one entity at a time. A state persists; validation is an action. Describe each important transition by source, event, guard, target and effect:

**Draft → Submitted** on submit, only when valid; save the submission.

- Define state meanings. Completed processing needn't mean delivery. Drawing a guard doesn't prove enforcement.
- Include failures, retries, cancellation, self-transitions and terminal states only where supported and relevant.
- Name important omissions. A final marker ends this view, not necessarily the entity or wider process.
- Use a transition table for long guards or effects. Keep independent flags separate instead of enumerating combinations.

## Change: what differs between versions?

Compare the same scope against a named baseline. Label implemented, proposed or hypothetical changes. Keep names stable where possible; a rename needn't change responsibility.

- Prefer two small views if an overlay obscures the comparison. Otherwise label added, removed and unchanged elements in text or a legend, not color alone.
- Retain enough unchanged context to locate the change. Trace the affected behavior: who takes over, what stays with the original owner and what remains unknown?
- Use a table, focused diff or change card for rules, values or responsibilities. Don't force a diagram or duplicate views.
