# Open an interactive session in a new tab

Only for an authorized launch. Read `herdr-app --skill` and `herdr-app commands`. Match `HC_TERMINAL_ID` in `herdr-app ls` to find the caller's space, not the focused space.

Use its ID, verified absolute worktree and requested or meaningful tab name. Build `argv_json` as a JSON argument array including any initial task. Paths and tasks are values, never shell fragments.

```sh
herdr-app do tab.new --space "$caller_space" --name "$tab_name" --folder "$worktree" --argv "$argv_json" --focus false
```

This starts one Core terminal without changing selection. Don't prelaunch via `hc run` or `terminal.keep`.

Record space/tab/pane/terminal IDs. Verify placement and startup through read-only layout and Core checks. Use `hc` for readiness, output, messaging and waits. Creation proves neither task execution nor Context attachment.

On timeout or partial launch, retain and inspect available IDs; report the gap rather than relaunching. Follow the calling skill's permissions and reporting contract. Leave requested sessions open unless explicitly temporary; follow Herdr cleanup rules.
