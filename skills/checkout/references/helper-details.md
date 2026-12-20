# Checkout helper details

## Which references resolve?

- HTTP(S), `ssh://user@host/group/repo`, `user@host:group/repo`, host-qualified paths or shorthand. A dotted first component identifies an unprefixed host. Require a namespace and repository.
- ASCII DNS-style hosts only. No ports, IPv6 literals, credentials except SSH users, empty labels or leading/trailing label hyphens.
- Path components allow ASCII letters, digits, `_`, `-` and `.`. Strip one terminal `.git`. Reject empty components, raw `.` or `..`, whitespace, controls, backslashes, percent escapes, local/file paths and unsupported schemes before filesystem or Git access.
- Ignore URL queries and fragments. Allow one trailing slash on URLs.
- GitHub suffixes `tree`, `blob`, `pull`, `issues`, `commit`, `actions`, `releases`, `compare` and `wiki` reduce to the repository, never the revision. Parser support doesn't make a deep link a checkout request. Reject other GitHub suffixes and non-GitHub `/-/` resources. Other hosts treat deeper paths as nested namespaces.

## Configuration

No config file. Use `--help` alone without touching Git or the cache. Flags can surround one repository argument. Unknown flags, extra arguments, repeated `--update-interval` or missing values fail.

| Variable | Default | Rule |
| --- | --- | --- |
| `CHECKOUT_DEFAULT_HOST` | `github.com` | Shorthand host |
| `CHECKOUT_CACHE_ROOT` | `$HOME/.cache/checkouts` | Relative to caller; initial `~/` uses HOME. No empty root or controls. |
| `CHECKOUT_UPDATE_INTERVAL` | `300` | Decimal nonnegative safe integer in seconds. CLI interval wins. |

## Receipts and output

The receipt in Git's administrative directory (normally `.git/pi-checkout-last-fetch`) contains decimal Unix seconds written only after successful clone/fetch. Missing, malformed or future timestamps trigger refresh. Read/write errors fail.

| Situation | Clone/reuse | Fetch | Fast-forward |
|---|---|---|---|
| Successful clone | `cloned` | `fresh` | `not-needed` |
| Reuse within the interval | `reused` | `throttled` | `not-attempted` |
| Fetch succeeded; tracked changes, detached HEAD, or no resolvable upstream | `reused` | `fresh` | `skipped` |
| Fetch succeeded; merge returned success | `reused` | `fresh` | `applied` |
| Fetch succeeded; merge refused | `reused` | `fresh` | `not-applied` |

`applied` means merge succeeded, possibly without new commits. The receipt proves fetch success, not working-tree currency.

Reuse existing paths, branches and files without migration. Without the new receipt, first reuse fetches regardless of older timestamps. Leave legacy receipts such as `.git/checkout-last-fetch` unread and untouched. Configuration names remain unchanged; `LIBRARIAN_*` stays retired.
