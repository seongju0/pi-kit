# Start an independent Pi chat

`/handoff` asks the agent to open a new foreground Pi Chat tab. It starts a turn, not a direct launch. Run it while idle with no pending messages.

```text
/handoff
/handoff Open a chat named API review in Tools. Review the current diff, report findings and stop. Read-only; no edits or publication.
```

The first command opens a blank chat. The second gives the new chat its own task and permissions. Use handoff only for an explicitly requested independent conversation. For work that reports back to a parent, use [Core children](../../skills/herdr/references/delegation.md).

## What crosses over

The agent calls `handoff_start`. The new chat doesn’t inherit the transcript or approvals.

| Input | Default or requirement |
| --- | --- |
| `cwd` | Existing absolute directory. Defaults to the caller’s directory even in another space. |
| `space` | Caller’s space, or an exact existing local ID or unique name. No space creation or fallback. |
| `name` | Automatic tab and session titles unless specified. |
| `model`, `thinking` | Normal defaults, or an exact `provider/model-id` and supported level. |
| `task`, `permissions` | Give the goal, scope and stopping point. A task requires separate permissions. |
| `context` | Requires a task. Supply an existing `projectId` and up to 32 single-line source references of 4,096 characters each. |

For a task, the tool writes a private `/tmp/handoff-*/task.md` and sends one short instruction to read it. Task text stays out of process arguments and tab properties. A blank chat gets neither a file nor a message.

## Check the result before retrying

`ready` means the backend started and any requested instruction appeared in the timeline, possibly provisionally. It doesn’t prove the agent read the file, attached Context or accepted the task. The destination should confirm those steps and stop if another project is attached.

Use the returned attempt, chat and [actual host address](../../skills/herdr/SKILL.md) to investigate. A blank session may not have a file yet. **Every call is a new attempt.** Don’t resend automatically. Cancellation doesn’t close an independent chat. Remove the private file only after confirming a complete read.

## Requirements

Install Herdr Core (`hc`), `herdr-app` and Pi Chat’s native mod and host. The caller needs a local `HC_TERMINAL_ID`. Check `mods/chat/config.json` and optional `data/herdr-chat/settings.json` under `HERDR_APP_HOME` (default `~/.config/herdr-app`). Node, Core and host paths must be absolute and available, and Pi must use its stock binary. Trust and login prompts require a person. There’s no alternate launcher.

[Package installation](../../defaults/README.md#install) already includes handoff. If upgrading from `pi-session`, retire only its verified extension and skill entries. Don’t register both or rewrite historical sessions.
