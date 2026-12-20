# Move a session

**Continue a saved conversation in another directory.** Pi waits for idle, forks the history and switches to the fork. The original stays where it was. The fork uses the destination’s default session directory unless Pi has an explicit custom session directory, which it keeps. The new session has its own ID and starts with an empty [task board](../task/README.md).

```text
/move                    Pick a directory interactively
/move ../other-worktree  Go directly to a relative path
/move /projects/api      Go directly to an absolute path
```

Direct paths resolve from Pi’s working directory without shell or tilde expansion. They bypass picker settings and don’t require `fd`. Choosing the current directory does nothing. Cancelling a switch removes the unused fork.

## Pick a directory

Type to fuzzy-search, use ↑/↓ to navigate, Enter to select or Escape to cancel. **Scope** rows select the search roots themselves.

You can go outside the search roots. Type `~/Wo` to complete a directory under home or `~/Work/` to list its children. **Use path** selects the exact directory you typed.

## Set search roots

By default, the picker searches below the current directory. To change that, edit `~/.pi/agent/extensions/move/config.json` under your Pi agent directory:

```json
{ "scope": ["~/Work", "~/Projects"] }
```

Use one absolute or home-relative path, or an array. `[]` means the current directory. Legacy `root` applies only when `scope` is absent. Invalid settings report an error rather than expanding the search. The picker rereads configuration each time; preserve it when updating the extension.

## Missing results?

Recursive search needs `fd` on `PATH` or in Pi’s `bin/`. Each root is scanned once per opening, including hidden and ignored directories but excluding `.git`, `node_modules` and recursive symlink traversal.

Scans stop at 10 seconds or 8 MiB. The picker reports incomplete scans and keeps results from other roots. It retains up to 20,000 directories per root and shows 50 matches, 10 at a time. Explicit completion caches up to 20,000 entries per parent.
