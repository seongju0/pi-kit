# Pi Kit

Standalone stock Pi skills and extensions. `skills/engineering/` contains shared
reference guidance, not another discovered skill. `extensions/` owns normal Pi
extensions; `defaults/` contains inert templates for deliberate local adoption.
Pi Chat's native host, UI bridge and installer live in a separate repository.
Changes to workflow snapshots must also be checked against Pi Chat's closed
v1 decoder and the paired fixtures in both repositories.

Use Node 26. Verify with `npm run typecheck` and `npm test`. Tests must use
scratch agent directories and synthetic external boundaries, never personal
stores, credentials or real providers. `CONTEXT_PACKAGE_DIR` optionally selects
an independent Context checkout for isolated discovery only.

Keep the five package defaults and four optional sources distinct. Preserve
peer dependencies, attribution and MIT notices. Do not add an installer,
automatic settings merge or alternate handoff launcher. Package installation,
local guidance changes and reload each require their own authorization.
