# Pi Kit

**Plan a change, review a diff or pick up unfinished work in Pi.** Pi Kit adds 14 skills and five extensions to stock Pi. Skills guide how the agent works. Extensions add tools and commands.

For example, ask Pi to review a change without editing it. The [review skill](skills/review/SKILL.md) guides the review. You can track follow-ups with [tasks](extensions/task/README.md) and ask Pi to [implement](skills/implement/SKILL.md) a fix separately.

## Install

Use Node 26+ and a Pi 1.8-compatible runtime. Clone into a permanent location and review the source before installing:

```sh
git clone https://github.com/seongju0/pi-kit.git
pi install "$PWD/pi-kit"
pi list
```

Pi loads the checkout directly. Start a new session to use it. For one trusted project, run `pi install --local /absolute/path/to/pi-kit` from that project instead.

## What you get

Choose a skill for the job. You don’t have to run them in order.

- **Engineering:** [research](skills/research/SKILL.md), [plan](skills/plan/SKILL.md), [implement](skills/implement/SKILL.md), [review](skills/review/SKILL.md), [deliver](skills/deliver/SKILL.md)
- **Collaboration:** [peer review](skills/peer-review/SKILL.md), [draft a PR](skills/draft-pr/SKILL.md), [walkthrough](skills/walkthrough/SKILL.md), [Mermaid](skills/mermaid/SKILL.md)
- **Agents and tools:** [Herdr](skills/herdr/SKILL.md), [orchestrate](skills/orchestrate/SKILL.md), [AGY review](skills/agy-review/SKILL.md), [checkout](skills/checkout/SKILL.md), [draft skills](skills/draft-skills/SKILL.md)

| Extension | Use it to |
| --- | --- |
| [Task](extensions/task/README.md) | Track work and dependencies in this session. Open `/task` in the terminal. |
| [Web search](extensions/web-search/README.md) | Research a public question and get an answer with source links. |
| [Workflow](extensions/workflow/index.ts) | Show the latest reported progress for research, planning, delivery or review on the current conversation branch. |
| [Orchestration](extensions/orchestration/README.md) | Keep track of who owns an assignment and where they reported back. |
| [Handoff](extensions/handoff/README.md) | Ask for a new independent Pi chat with `/handoff`. Requires Herdr and Pi Chat. |

Progress reports don’t verify completion. Installing a skill doesn’t authorize it to run. Pi Chat and Context are separate projects.

**Optional extensions** ship disabled. Try one for a session with `pi -e /absolute/path/to/pi-kit/extensions/move/index.ts`.

- [Move](extensions/move/README.md) forks a saved conversation into another directory.
- [View](extensions/view/README.md) opens a file or directory in your editor.
- [No-sleep](extensions/no-sleep/README.md) asks macOS to prevent idle sleep while Pi is open.
- [Continue](extensions/continue/index.ts) sends “continue” with Shift+Alt+Enter when Pi is idle.

## Agent-assisted local adoption

Already have custom skills, tools or settings? Ask Pi to [compare your setup](defaults/README.md) and show the proposed changes first. The [instruction template](defaults/AGENTS.template.md) and [settings](defaults/settings.json) are optional. Installation applies neither.

## Development

```sh
npm ci --ignore-scripts
npm run typecheck
npm test
```

Tests use the real Pi SDK, temporary state and simulated services. Set `CONTEXT_PACKAGE_DIR` to a separate Context checkout to check discovery together. These tests don’t exercise live providers or the native app.

## License and origin

[MIT](LICENSE) · [Original agent-stuff notice](licenses/agent-stuff-MIT.txt)

Pi Kit originated in the retired repository `https://github.com/seongju0/agent-stuff`. The standalone package was extracted from `agent-resources/` and its development files in `seongju0/pi-chat` (formerly `seongju0/pi-kit`), commit `9b3e1ee605b872a2285c5032840f2f36962ef227`.
