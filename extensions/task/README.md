# Track tasks in one session

Open `/task` in Pi’s terminal or ask the agent to use `task`. Tasks don’t start workers or require a Context project.

```js
const { tasks } = await tools.task({
  action: "create",
  subject: "Fix authentication",
  description: "Reject expired tokens and keep valid sessions working."
})
await tools.task({ action: "update", id: tasks[0].id, status: "in_progress" })
```

In codemode, `list` returns all tasks. `create`, `get` and `update` return `{ tasks, storage }` with the affected task in `tasks[0]`. Use the task’s ID for `get` and `update`.

## Dependencies

Tasks start `pending`. Only `completed` dependencies unblock work, not `failed` or `cancelled` ones. A blocked task can’t start or complete. Reopening a prerequisite leaves dependent statuses alone. You can still correct a title or description.

`dependsOn` replaces the **entire list**. Use `[]` to clear it. Missing IDs, self-dependencies and cycles are rejected.

## What survives?

| Action | Task board |
| --- | --- |
| Resume or reload | Restored for the same session |
| `/tree` | Unchanged, even when revisiting an earlier turn |
| `/new` or `/fork` | Empty |
| `--no-session` | Memory only |

Pi stores tasks in `<agent-dir>/tasks/sessions/<session-id>.json`. Reads don’t create a file. Writes replace it atomically. Invalid files report an error rather than silently resetting.

## Native host integration

A parent RPC session with `PI_TASK_UI_V1=1` (legacy `HERDR_CHAT_HOST=1` only when unset) and a matching companion can read and edit tasks without a model turn. The host sends `pi.task.native.request.v1` with the active session, request ID and generation. Match `pi.task.native.reply.v1` explicitly. Successful writes emit `pi.task.native.changed.v1` with an increasing revision.

- `describe`, `list`, `get` and `dependencies` read state. Lists omit descriptions and dependencies. `get` includes the description and first dependency page.
- Pages hold up to 50 rows and 256 KiB. Finish all pages at one revision before replacing dependencies. Restart on `cursor_reset`.
- `create` and `update` use the same rules as the tool. Inputs are limited to 128 KiB. Submit only changed fields and confirm cancellation before dispatch. On timeout, read back before retrying. There’s no delete or execute action.
