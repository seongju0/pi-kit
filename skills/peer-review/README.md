# Peer review

Evaluate a PR in chat. A bare PR URL targets this skill; selection depends on the model, not a URL router. In Pi, try `/skill:peer-review https://github.com/OWNER/REPO/pull/123`.

- **Explain only:** [Walkthrough](../walkthrough/references/pr-walkthrough.md).
- **Review a local diff:** [Review](../review/SKILL.md).
- **Evaluate a PR:** [Peer review](SKILL.md) uses Review's rubric and coordination. Its Report section covers proposed GitHub comments. Nothing posts automatically.

## Adopt

Copy this directory alongside `review/`, `walkthrough/` and the reference-only [engineering bundle](../engineering/README.md). Preserve local changes. Follow linked prerequisites for the selected route, including external framework skills.

Use authenticated PR access (normally `gh`) and Git for local inspection. Missing revisions may be fetched. Temporary detached checkouts are source-only. Worktree creation and running checks require external `qa-toolkit` and project guidance. If missing, disclose it and continue pinned inspection.

No browser, HTML renderer or separate summarizer required. No automatic installation, PR execution, fixes, publication or watching.

## Check behavior

- In a fresh agent, try a bare PR URL, explanation-only request, follow-up and local diff. Check routing, evidence and limits.
- Confirm comments are plain and concise. Try a confirmed defect, optional improvement, unresolved concern and no findings. A direct-request bypass isn't necessarily a normal UI failure.
- Check stacked bases and later wiring, a missing local head, a dirty unrelated checkout and a separate request for executed checks. Verify pinned evidence, QA boundaries and safe cleanup.

`npm test` checks discovery and retained suites, not live GitHub access, routing, worktree setup or review quality. Report fresh-agent trials separately.
