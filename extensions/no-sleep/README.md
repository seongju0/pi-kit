# Keep a Mac awake

When loaded, this extension asks macOS to prevent idle sleep **while Pi is open**, even between turns. The display can still sleep. To protect only active work, run `/no-sleep agent`.

It affects the Mac running Pi, not an SSH client or a VM’s physical host. Other platforms don’t launch a helper.

## Change the current session

| Command | Effect |
| --- | --- |
| `/no-sleep` or `/no-sleep status` | Show policy, display preference and helper state. |
| `/no-sleep on` | Enable the current scope or retry a failed helper. |
| `/no-sleep off` | Stop the helper without changing scope. |
| `/no-sleep session` | Cover idle time too. |
| `/no-sleep agent` | Cover runs, retries, compaction and approval waits until `agent_settled`, including aborts. |
| `/no-sleep help` | Show syntax and limits. |

Changing scope doesn’t turn protection on. Commands are temporary: `/reload`, `/new`, `/resume` and `/fork` stop the old helper and reapply the environment defaults.

## Set defaults before launching Pi

| Variable | Default | Alternative |
| --- | --- | --- |
| `PI_NO_SLEEP` | `1` (enabled) | `0` (disabled) |
| `PI_NO_SLEEP_SCOPE` | `session` | `agent` |
| `PI_NO_SLEEP_DISPLAY` | `0` (allow display sleep) | `1` (prevent idle display sleep) |

Empty values use defaults. Other values, including extra whitespace or different case, disable protection with a warning. Correct the environment and reload. Changing the display preference won’t reconfigure a running helper.

## Check protection

`running` means the helper exists. To verify the macOS assertion, match its PID from `/no-sleep status` to `PreventUserIdleSystemSleep` in:

```sh
pmset -g assertions
```

A failed helper reports once and waits for `/no-sleep on`. Without a UI, check stderr for `[no-sleep]`.

Pi runs `/usr/bin/caffeinate -i -s [-d] -w <Pi PID>` and stops only its own helper. Don’t rely on `-s` on battery or on `PreventSystemSleep` alone. This doesn’t override lid closure, forced sleep, low battery, thermal protection or shutdown. Display protection doesn’t unlock the screen.

Automated tests simulate the helper. A Mac smoke test checked startup, off/on and exit, not overnight or hardware-specific behavior.
