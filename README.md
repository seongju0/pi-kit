# Pi Kit

Custom Pi extensions and skills I find useful.

## Extensions

| Extension | Description | Enabled by default |
| --- | --- | --- |
| [task](extensions/task/README.md) | Track tasks and dependencies within a session. | Yes |
| [web-search](extensions/web-search/README.md) | Search the web and return an answer with sources. | Yes |
| [continue](extensions/continue/index.ts) | Send “continue” with Shift+Alt+Enter when Pi is idle. | No |
| [move](extensions/move/README.md) | Fork a saved session into another directory. | No |
| [no-sleep](extensions/no-sleep/README.md) | Prevent idle sleep on macOS while Pi is running. | No |
| [view](extensions/view/README.md) | Open a file or directory in an editor. | No |

## Optional Pi Roam plugin

`seongju.pi-kit` is separate from the stock Pi defaults. Roam Settings lists
its two capabilities separately:

- **Kit tasks** keeps a task board for the current session only. Only completed
  prerequisites unblock dependent tasks.
- **Kit web search** uses a Roam provider account with a stored Codex OAuth
  sign-in or Anthropic API key. Custom provider configuration and model overrides
  are not supported. Only the query and optional purpose are sent as user input,
  not the rest of the conversation. Do not include private or sensitive data.

For offline development checks, use Node 26.15.1 or newer in the Node 26 line,
this checkout’s existing dev dependencies, and an installed Roam 1.10 SDK:

```sh
PI_ROAM_DIR="/path/to/node_modules/@earendil-works/pi-roam" npm run check:roam
```

The command typechecks and runs the Roam SDK’s `plugin check` and synthetic tests
in a temporary copy. It does not install dependencies, activate the plugin, or
use a running Roam server.

## Skills

| Skill | Description |
| --- | --- |
| [agy-review](skills/agy-review/SKILL.md) | Get a second opinion from Antigravity. |
| [checkout](skills/checkout/SKILL.md) | Cache remote Git repositories for inspection. |
| [deliver](skills/deliver/SKILL.md) | Implement a change, get an independent review and open a draft PR. |
| [draft-pr](skills/draft-pr/SKILL.md) | Write or revise a pull request title and description. |
| [draft-skills](skills/draft-skills/SKILL.md) | Write and refine agent skills. |
| [roam](skills/roam/SKILL.md) | Delegate to native Pi Roam subagents. |
| [herdr](skills/herdr/SKILL.md) | Manage terminals and child agents in Herdr. |
| [implement](skills/implement/SKILL.md) | Implement and verify a change. |
| [mermaid](skills/mermaid/SKILL.md) | Write and fix Mermaid diagrams. |
| [peer-review](skills/peer-review/SKILL.md) | Review a pull request. |
| [plan](skills/plan/SKILL.md) | Plan a code change. |
| [research](skills/research/SKILL.md) | Investigate a question using primary sources. |
| [review](skills/review/SKILL.md) | Review local code changes. |
| [walkthrough](skills/walkthrough/SKILL.md) | Explain code, decisions and trade-offs. |

[Setup](defaults/README.md) · [MIT license](LICENSE) · [Original notice](licenses/agent-stuff-MIT.txt)

Original source: `https://github.com/seongju0/agent-stuff` (retired).
