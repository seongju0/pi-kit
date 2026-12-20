# Optional workflow progress

Use this only when the harness advertises the `workflow` tool and the task warrants Research, Plan, Deliver or Review. Without that tool, follow the skill normally; missing telemetry is not a methodology blocker.

Read the current snapshot before starting or resuming. Start a run for the requested workflow, not automatically for the next stage after completion. Reuse the matching active run's `runId` when updating. Report meaningful transitions, a blocker and the final outcome—not every tool call.

| Kind | Supported stages, in methodology order |
| --- | --- |
| `research` | `scope`, `investigate`, `report` |
| `plan` | `scope`, `investigate`, `specify`, `report` |
| `deliver` | `scope`, `plan`, `implement`, `review`, `remediate`, `publish`, `report` |
| `review` | `scope`, `inspect`, `report` |

Statuses are reported `running`, `blocked`, `completed` or `cancelled`. Skip inapplicable stages; `publish` is not permission to publish. Preserve the skill's approval gates and the person's narrower restrictions.

Store only a concise title/summary and bounded artifact or direct-child references. Keep full findings/plans/reviews with Context or the agreed artifact owner. Preserve pinned versions/hashes where available, distinguishing supplied assertions from checks actually performed. Child assessments describe the parent's reported assessment; process activity or report delivery is not acceptance. Historical references never establish ownership or permission to control a child.

The extension owns run identity, origin and timestamps. Read again after resume/tree changes; do not reconstruct metadata from an old tool result or start a replacement run to hide an uncertain write. A completed run is not approval to implement, launch, publish or execute the next workflow. All real effects still use their ordinary owners and current permissions.
