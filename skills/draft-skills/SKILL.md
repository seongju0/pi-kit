---
name: draft-skills
description: Creates and refines agent skills with concise prose, clear activation descriptions and actionable workflows. Use when asked to create a skill or revise a SKILL.md, its metadata or supporting files—not merely to use an existing skill.
---

# Draft skills

**What decision changes?** Keep instructions a maintainer can understand and an agent can act on. Authoring doesn't authorize running the workflow, installing dependencies or publishing.

## 1. Define the job

Name input, outcome and stop condition. Choose three requests and expected results before drafting: normal use, a meaningful boundary and a nearby non-trigger.

Reuse the skill that owns the job. Edit canonical source, not installed upstream copies. In Pi Kit:

- Keep skills and sibling references under `skills/`. Separate only actual harness-specific content. Keep workplace policy local.
- Keep the inventory clear. Document adoption, companions and prerequisites with their owner, not a new installer or manifest.

## 2. Write for scanning

Use `<name>/SKILL.md` with valid frontmatter. Match the directory: lowercase letters or digits separated by single hyphens, at most 64 characters. Describe what and when in 1–1,024 characters without “I” or “you.” For command-only skills set `disable-model-invocation: true`.

```markdown
---
name: summarizing-changes
description: Explains Git diffs for reviewers. Use when asked to explain a changeset without creating or publishing a PR.
---

# Summarize changes

Read the diff and affected callers. Explain what changed and why.
Separate verified results from gaps. Don't edit or publish.
```

- **Name the principle, then the decision.** “Deep module” helps if it tells readers to check what callers no longer need to know. Skip slogans that need a glossary.
- Prefer a couple of plain sentences or bullets. Keep concrete examples for genuine ambiguity. Cut repetition, not meaning.
- **One rule, one owner.** Keep the main path, triggers and stop conditions inline. Link conditional detail directly with relative paths and explicit read triggers. Count required references when judging length.
- Be exact about actors, approvals, privacy, timing, failures, outputs and fragile steps. Keep consequential qualifiers. Don't replace gates with catchphrases.
- Verify prerequisites, tools and commands. Reuse helpers for mechanics; use prose for judgment. Reading isn't executing. Use model workarounds only for observed failures; revisit when models change.

## 3. Check behavior

Expose automatic skills to a fresh agent with the intended models when available. Try plain requests without naming the skill. Forced loading tests only the body. Inspect results and references read; fix observed gaps. Judge correctness, instruction-following and unnecessary context, not brevity alone. Compare with the previous version or no skill before claiming improvement.

Use host tooling for frontmatter, discovery and links; run project checks. Don't assume cross-harness parity. Keep synthetic trials free of external or destructive effects.

Report paths, activation, checks and untested cases/models. Static checks aren't behavioral proof. Install or publish only on request.

Sources: [Anthropic](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices), [Red Hat](https://next.redhat.com/2026/07/28/building-skills-for-ai-agents-pitfalls-and-best-practices/) and [Matt Pocock on Leitwörter](https://x.com/mattpocockuk/status/2066922013000671731).
