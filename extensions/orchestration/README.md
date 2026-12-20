# Track assignments across sessions

Use `/orchestrate` to see the workers, assignments and reports this session manages. The extension stores references, **not running agents**. The [orchestrate skill](../../skills/orchestrate/SKILL.md) guides the manager. [Herdr](../../skills/herdr/SKILL.md) handles processes and messages.

## Inspect or start a turn

- `/orchestrate` opens this session’s managed relationships. **Prepare skill prompt** fills the composer without sending. It asks before replacing a draft.
- `/orchestrate <mandate>` requests one `/skill:orchestrate` turn while idle. It doesn’t queue work or create a relationship. Pi provides no delivery receipt. Check for errors before sending again.

The agent can also use the `orchestration` tool directly. Send a message in a saved session before creating records. Memory-only and unsaved sessions can read but not write.

## Who can change a relationship?

`create` uses the current session’s ID and file. A person confirms the title, manager and optional Context project. Existing records require `relationshipId` and `expectedRevision`. The store checks ownership and revision together.

| Situation | Action |
| --- | --- |
| Resume the same session and file | Continue as manager. |
| Move the file without changing its ID | Confirm `update_binding` with the expected old file. |
| Change managers | The new manager requests `transfer` with the previous ID, file, revision and reason. A person confirms. |
| Fork, `/new` or `/move` | No role is inherited. Transfer explicitly if needed. |
| Close a relationship | History stays readable. No further edits or transfers. |

Transfer changes who manages the records. It doesn’t reparent a running child or reroute its reports. The same ID and file don’t distinguish concurrent processes.

## What gets recorded?

- `upsert_worker` keeps a stable ID and reserved name. Rebinding changes the version. Use `pi_session` with observed IDs and files for new Herdr Pi workers. Legacy native subagent references remain readable.
- `upsert_assignment` preserves the original issuer, manager generation and worker binding. Updating the return address, status or task reference doesn’t update a native task.
- `record_report` stores a run, journal reference, file and supplied SHA-256, pinned Context document or credential-free URI and revision. A conflicting source can’t overwrite an existing entry.
- `review_report` requires the manager to confirm reading the body before accepting it. The extension doesn’t fetch, hash or preserve reports. Read the evidence and reconcile Context separately.

Pi receives a short reminder of current roles each turn. References never grant authority.

## Find records and recover from conflicts

Use `list`, then `get` for `summary`, `workers`, `assignments`, `reports` or `history`. Keep the first page’s revision for later offsets. On `cursor_reset`, start over. On ownership conflicts, `store_busy` or uncertain writes, read current state before deciding whether to try again.

Only confirmed creation initializes `<agent-dir>/orchestration/relationships.sqlite`. Reads don’t create a store. A missing store lists no relationships; a malformed store reports an error rather than resetting data. Node 26+ supplies SQLite. Context isn’t required.

Limits: 64 KiB per input, 16 KiB per record, 32 KiB per page and 4 KiB per pointer. Concurrent additions can change later pages.
