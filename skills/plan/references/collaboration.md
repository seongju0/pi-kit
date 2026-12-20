# Planning collaboration

For substantial planning, use **one parent and one read-only planning child**. A direct planning request includes this unless narrowed; loading the skill doesn't. Small local plans may stay in-process unless the caller requires a child.

- **Parent:** owns user decisions, scope, verification and final acceptance.
- **Planner:** inspects source, traces callers and effects, compares alternatives and drafts the spec. A delegated planner is a leaf: no agents or later stages.

Keep the same child for follow-up exchanges within this planning assignment only. Don't widen permissions or reuse it for implementation or independent review. Deliver starts each stage fresh.

## Pi planning model and launch

Default: `openai-codex/gpt-6.3-astra` for planning children, standalone or under Deliver. Honor explicit overrides. Leave parent and other stages unchanged. No thinking level is prescribed. Omit unspecified selectors; report observed model/thinking if available, not requested settings as proof.

In Pi, first read [Herdr](../../herdr/SKILL.md) and [Parent-owned chat children](../../herdr/references/delegation.md) fully. Pass the exact physical provider/model through Core/chat. Missing Core, template, launcher or model blocks delegation. Report it; don't substitute another model, independent session or parent-only Pi delivery. Elsewhere use native child controls.

## Discuss, verify, accept

1. **Assign:** Give the child the outcome, decisions, exclusions, questions, repository/worktree, revision, required skills and exact source targets. Require access confirmation or a blocker. Supply the parent address and one private report path before launch.
2. **Bound:** No inherited conversation or approval. Separate evidence from permissions. Default to inspection and writing the spec report only. Name separately approved checks. Parent normally owns Context writes. No application edits, Git mutations, service calls or publication by default.
3. **Discuss:** Return a proposal or blocker before elaborating a material choice. Parent challenges assumptions; planner independently checks the code. Take scope, behavior and safety decisions to the user. Agent agreement isn't approval.
4. **Refresh:** Send changed decisions and sources, not transcripts. Recheck affected conclusions on drift; don't mix snapshots or reset others' work.
5. **Accept:** Use Plan's full requirements and the harness report protocol for drafts and final returns. Label draft, blocked or ready. The parent reads the complete result, independently verifies consequential claims and locations, and preserves the accepted spec. Delivery or idle isn't acceptance.

Report uncertain launches or delivery; never automatically retry or replace. After acceptance or explicit stop, clean up only the owned child. Stop at the spec.
