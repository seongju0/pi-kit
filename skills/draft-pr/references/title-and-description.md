# PR titles and descriptions

Wording only. For substantive behavior, read [Walkthrough](../../walkthrough/SKILL.md) and [PR walkthroughs](../../walkthrough/references/pr-walkthrough.md). Title-only edits need neither. See [Illustrations](../../walkthrough/SKILL.md#illustrations) when unsure.

## Write for the reviewer

- **Title:** Name the action and outcome in repository style. Keep a fitting title.
- **Structure:** Use the repository template when present. Preserve required headings, wording, emoji and fields. Fit the walkthrough inside it at the requested depth. Keep motivation, behavior and verification separate where requested. Without a template, use problem → change → verification.
- **Context:** Explain enough to understand without reading the ticket. Keep useful human context, links and caveats. Replace stale claims throughout. Cut session history and coordination; keep resulting verification or rollout constraints.
- **Behavior:** Preserve a user-selected walkthrough's meaning, order, examples and useful illustrations. Reformat rather than summarize it away.
- **Limits:** Put failures, transactions, privacy, permissions, compatibility, rollout and scope beside the affected behavior. Point back from affected-area fields if needed. Don't bury essential restrictions in links or list untouched areas.

## What does the evidence prove?

Separate completed checks, suggested steps and gaps. Say what each check proves. Consolidate reruns; qualify older evidence worth retaining. Distinguish proposed, local and published changes from live configuration and remaining activation gates.

Verify examples against the diff and callers. Never invent failures, fixtures, results, live-service verification or full-suite/CI coverage. Caption media; appearance doesn't prove backend behavior. State gaps once. Exclude credentials, PHI and client identifiers throughout.

## Final check

Could an unfamiliar reviewer retell what changed and why? Check template fit, before/after, current vs proposed behavior, evidence and limits. Cut duplicate views. Matching saved text confirms the write, not the quality.
