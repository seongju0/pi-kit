---
name: agy-review
description: Obtain an independent Antigravity (AGY) review or second opinion through an ordinary Herdr Core AGY chat child following the review skill. Use for an AGY review request or an explicitly requested visible interactive AGY reviewer tab. Not for ordinary in-process reviews or generic delegation.
---

# AGY review

[Review orchestration](../review/references/orchestration.md) chooses depth and roles. This skill launches one finite Core AGY reviewer per invocation. A leaf launches nothing; only an explicitly assigned coordinator may launch bounded specialists. No fixes, publication or broader access by implication.

**Permission exception:** New Core reviewers use `--dangerously-skip-permissions`, auto-approving **all tool requests**, including commands, writes and MCP. Read-only is an instruction, not a sandbox. The flag can't make missing MCP tools available and doesn't apply to ordinary chats or interactive tabs. Remaining trust decisions belong to the person.

## Prepare before launch

- Verify absolute worktree, branch, HEAD, status and exact range, dirty files or document version. Ask on ambiguity. Include goal, settled behavior, exclusions and current permissions separately from evidence.
- Require target verification and full reads of governing sources, repository guidance and [Review](../review/SKILL.md) via accessible absolute paths. Review owns methodology and findings.
- Verify Context ownership. Ask before switching or on ambiguity. Don't create tracking. Exclude unrelated history and sensitive data.
- Assign a private report path in a unique `/tmp` directory and verify the parent Core return address.

| Context | Required grounding |
| --- | --- |
| Both (usual) | Expected project UUID, current Context and complete pinned material |
| Live | Expected UUID and current Context |
| Pinned | Complete supplied sources; no attachment claim |
| None | No associated Context |

## Choose one route

Read [Herdr](../herdr/SKILL.md). Only an explicit visible reviewer or separate-tab request uses [Interactive session](references/interactive-session.md). Never fall back to it.

Otherwise read [Parent-owned chat children](../herdr/references/delegation.md) and [AGY child setup](references/child-setup.md). Use validated direct launch and configured model/thinking unless explicitly overridden. Live/both: send setup only; release review once after READY confirms the expected owner. Missing prerequisites block. No downgrade, alternate launcher or in-process substitute.

## Assess the evidence

Require the full written report then a `Delegated report:` notification. Follow Herdr wait rules. Read the report, verify findings against the target and separate reported from parent-run checks. Return findings, limits and path. Missing reports remain unresolved; don't replay. Clean up accepted finite children and retain reports.
