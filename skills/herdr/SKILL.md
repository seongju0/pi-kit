---
name: herdr
description: Use Herdr Core's installed CLI guidance for terminal/process work and authorized parent-owned chat delegation in configured Herdr/Pi environments. Read before managing terminals, agents, background processes, spaces, tabs or panes, or when the Herdr environment is unidentified. Not for ordinary short shell/file commands; reading it grants no launch authority.
---

# Herdr

**Core runs programs; the app arranges windows.** Requires Herdr Core’s `hc`, plus the Herdr app and `herdr-app` for layout work. These aren't bundled. This skill grants no launch, service or data access.

## Verify the environment

- Before session operations, verify a nonempty, unambiguous `HC_TERMINAL_ID`. It's the caller's Core address, not a pane ID. CLI availability alone isn't enough.
- Run `hc --skill` for the current manual. Diagnose missing or conflicting markers and nested environments with read-only environment/process checks and CLI help. Ask if unresolved. Never forge markers or substitute launchers.
- Before inspecting or changing layout, run `herdr-app --skill`. Match the caller's terminal address in `herdr-app ls`, not keyboard focus.
- Missing or failing required tools block the operation. Don't restart the user's app or Core to repair it unless asked.

## Choose the route

- **Parent-owned Pi workers:** Read [Parent-owned chat children](references/delegation.md) fully before authorized delegation. Use Core/chat and the configured stage model. Other harnesses use their own routes.
- **Independent Pi chat:** Only on explicit request, use the environment’s documented new-chat controls. Never put private task text in launch arguments or substitute a background child.
- **Other requested interactive sessions:** Follow [Session placement](references/placement.md) for a new tab.
- **Local apps and tests:** Follow project runtime guidance for setup. Use Core for processes.

## Verify effects

Track exact owned IDs. Follow the installed manual for readiness, draft-safe sends, waits and cleanup. For busy workers use exact IDs and respect pending drafts; don't force a blocked send. Preserve trust decisions. Inspect uncertain launches and sends; never replay blindly. Collect actual output and exit state before claiming success.

Stop remaining task-owned processes, remove temporary resources and verify cleanup. Preserve user consoles, shared services and intentionally persistent sessions. Never close your own pane or its containing tab, workspace or session. Ask when ownership is uncertain.
