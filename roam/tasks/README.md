# Roam session tasks

A Roam administrator can add **Kit tasks** at a place. There is no default
setting. Where agents inherit the setting and hold its Use grant, they can call
`seongju__pi_kit__tasks__create`, `__list`, `__get` and `__update` in Code Mode.
The setting grants access, not a shared board: each session has its own board
and task IDs, even when sessions inherit the same setting.

All tools return `{ tasks }`. Use `tasks[0].id` from create, or an ID from list,
with get or update. Only completed prerequisites unblock a task. `dependsOn`
replaces the complete dependency list; `[]` clears it. Tasks are bookkeeping,
not permission to execute work.

The board survives opening the same session's store again. Writes are atomic
and Roam does not replay interrupted mutations. An interrupted call might have
committed: list or get before sending another write. No stock Pi task file is
read or imported.

## Root facet wiring

- `worker.ts`: import `registerTasksWorker` from `./roam/tasks/worker.ts` and
  call `registerTasksWorker(self)` in the worker facet.
- `server.ts`: import `registerTasksServer` from `./roam/tasks/server.ts` and
  call `registerTasksServer(host)` in the server facet.
- `web.ts`: `TasksKind` and `taskMessages` in `./roam/tasks/contract.ts` supply
  the kind and strings for the standard Roam setting. There is no task view.

Both facets use the root `kit` plugin identity (`seongju.pi-kit`).
