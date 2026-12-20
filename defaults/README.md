# Pi Kit setup

## Install

Use Node 26+ and a Pi 1.8-compatible runtime. Clone into a permanent location and review the source before installing:

```sh
git clone https://github.com/seongju0/pi-kit.git
pi install "$PWD/pi-kit"
pi list
```

Pi loads the checkout directly. Start a new session to use it. For one trusted project, run `pi install --local /absolute/path/to/pi-kit` from that project instead.

Try an optional extension for one session with `pi -e /absolute/path/to/pi-kit/extensions/move/index.ts`.

Kit no longer provides `/handoff` or `handoff_start`. Use the environment’s own controls for independent sessions. Check for explicit extension paths and local guidance that still refer to Handoff. Preserve existing private handoff files and session history.

When upgrading, remove stale registrations and guidance for the retired workflow and orchestration tools and orchestrate skill. Preserve historical sessions and the orchestration database; no migration is needed. Review any personal links or local edits before changing them.

## Adapt Pi Kit to an existing setup

Ask your agent:

> Compare Pi Kit with my installed resources, active instructions and tool settings. Show me what would change and flag conflicts. Don’t install, edit or reload yet.

Approve installation, local edits and reload separately. Inspect only relevant non-secret fields. Keep unrelated packages, personal and workplace rules, provider settings, credentials, MCP, Context and session data intact.

## Register each resource once

Check `pi list`, `pi config`, explicit paths and symlinks, including broken ones. Compare resolved targets and contents. Reuse equivalent entries; stop on unclear ownership. Don’t copy the two [default extensions](../README.md#extensions) into another discovery directory.

Pi records the package in `settings.json` without copying files or installing dependencies. Later source edits affect future loads. Personal paths resolve from the agent directory (`PI_CODING_AGENT_DIR`, SDK `agentDir` or `~/.pi/agent`); project paths resolve from `.pi`. Check the resulting entry before merging settings.

Keep skill directories and sibling references together. Preserve AGY’s shared skill links; Pi extensions aren’t AGY plugins. Browser integrations are separate. Keep profile choices local and automated tests isolated. If a required browser or skill is missing, report it rather than switching tools.

## Merge instructions where Pi reads them

Pi uses the first usable file **per directory**: `AGENTS.override.md`, `AGENTS.md`, `AGENTS.MD`, `CLAUDE.md`, then `CLAUDE.MD`. An override doesn’t replace guidance from other directories. Edit the active, owned source, preserving symlinks. Replace overlapping guidance with the relevant [template](AGENTS.template.md) sections instead of appending the whole file.

**Using Pi Chat?** Its installer rewrites the `herdr-chat:subagents` block. Don’t duplicate [Herdr](../skills/herdr/SKILL.md) routing there. If authorized to replace it, remove only that block and use `--no-subagents` on future installs. This also skips creating and updating Core templates. Verify the required Core templates already exist and agree on who maintains them before removing the block.

## Merge three settings, not the whole file

[settings.json](settings.json) delivers all queued steering and follow-up messages at each eligible point. It also enables `codemode` alongside other tools. Check project overrides and launch flags (`--tools`, `--no-tools`, `--no-builtin-tools`) first.

| Existing `defaultTools` | To add codemode |
| --- | --- |
| Inherited tools | Use `["+codemode"]`. |
| Plain names | Add `"codemode"` to the explicit selection. |
| Ordered modifiers | Preserve their order and resolve any `-codemode` deliberately. |
| `[]` | Use `["codemode"]`. A `+` here would restore the other built-ins too. |

An empty selection disables built-ins, not extension or SDK tools. Don’t apply these rules to other arrays.

## Verify before reloading

Validate JSON, show the changed fields and confirm each resource loads once. Check the effective tools and that Pi’s codemode extension is enabled. No model call is needed.

Wait for active work, children and other session writers to finish. Stock Pi’s `/reload` can add tools without fully resetting the selection. Start a new process for a clean check. Pi Chat’s managed reload replaces the process; don’t reload extensions in place during command dispatch.
