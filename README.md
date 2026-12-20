# Pi Kit

A standalone stock Pi resource package. Native Herdr chat is maintained separately
in Pi Chat; this repository does not include its host, installer or app bridge.
Use Node 26 and a Pi 1.8-compatible runtime; Pi supplies its SDK/agent/model/TUI
packages and TypeBox as peers.

- `skills/`: 14 discovered skills with complete sibling references; engineering is reference-only. Browser integrations and their upstream skills are installed separately, with routing and profile defaults owned by local guidance/configuration.
- `extensions/`: five package defaults—task, handoff, passive orchestration, web-search and workflow—plus optional source. The app-only native bridge and global lock are separate.
- `defaults/`: [behavioral baseline](defaults/AGENTS.template.md) and [native-focused settings](defaults/settings.json), for deliberate local integration, not automatically loaded policy or settings.

The preset enables Pi's `codemode` tool for scripts that combine tool calls;
it does not switch to codemode-only tool presentation. `steeringMode: "all"`
and `followUpMode: "all"` deliver all queued messages of that kind at each
eligible delivery point instead of one at a time. These are backend preferences,
not requirements for native app rendering. TUI-only and redundant settings are
omitted; keep existing personal TUI preferences unless separately changing them.

## Agent-assisted local adoption

Ask an agent to adapt these defaults to your existing setup, with an explicit
scope for local edits. This guide grants no standing authority, performs no
migration and does not change the app installer. Package installation, guidance
integration and reload are separate effects.

1. **Inspect narrowly and propose the delta.** Use a reviewed stable checkout's
   repository root, not a disposable worktree or a Pi Chat release archive. Local packages load from source without copying, so later
   edits affect future loads. Establish the effective agent directory
   (`PI_CODING_AGENT_DIR`, SDK `agentDir`, or default `~/.pi/agent`), trusted project
   settings, launch-time tool overrides and discovered resource paths. Inspect only
   relevant non-secret fields and guidance; do not read credentials or print whole
   personal configuration. Check file/link ownership and resolved targets, including
   dangling symlinks, before proposing edits.
2. **Reconcile resource owners, then install when authorized.** Compare existing
   package declarations, explicit paths and discovery links by resolved source and
   content; reuse equivalent registrations rather than duplicate-installing.
   Reconcile only verified superseded kit entries, preserving unrelated packages,
   extensions, tools, workplace resources, independent Context, sessions and state.
   Stop on foreign/differing ownership. For a new declaration use stock Pi's
   `pi install /absolute/stable/pi-kit`; `--local` selects trusted
   project scope instead. Pi writes its own package entry in `settings.json`;
   inspect the resulting file before integrating settings. User resource paths
   resolve from the agent directory, project paths from `.pi`. Local packages do
   not install dependencies. Keep complete skill directories and sibling references;
   do not also copy the five default extensions into a discovery root. AGY keeps
   its supported shared-skill registration; Pi extensions are not AGY plugins.
3. **Integrate the baseline at the existing instruction owner.** Pi selects the
   first usable file per directory in this order: `AGENTS.override.md`, `AGENTS.md`,
   `AGENTS.MD`, `CLAUDE.md`, `CLAUDE.MD`. Agent-directory and ancestor/project context
   still compose; an override replaces only its own directory's file. Do not create
   an `AGENTS.md` that shadows existing guidance or edit an inactive file by mistake.
   Deliberately replace overlapping kit guidance and retain unrelated personal/work
   rules, rather than appending or copying the whole template. Preserve symlinks and
   edit their owned source only within the approved scope. Adopt the referenced kit
   skills/tools coherently. Browser interaction follows installed local guidance
   and the selected integration's upstream skill; browser integrations are not
   bundled. Keep authenticated-profile defaults local, and preserve isolated
   project-test or headless `agent-browser` workflows. Report a missing prerequisite
   instead of silently switching browsers.
   Keep delegation details with `herdr`/`agy-review`, not a second recipe. The app
   installer owns the `herdr-chat:subagents` marker-bounded note in `AGENTS.md`;
   reconcile that overlap explicitly. If replacing that note is authorized, remove
   only its bounded block and use the app installer's existing `--no-subagents`
   option on future installs/updates to prevent re-adding it. That option also
   skips chat-template creation/updates: retain and verify the reviewed installed
   templates required by `herdr`/`agy-review`; do not assume this flag provisions
   them. Edits inside the managed block do not survive installer rewriting. If
   template maintenance and note ownership cannot both be reconciled within the
   approved local scope, stop and report the conflict rather than layering routing.
4. **Integrate the three selected settings, not a whole-file replacement.** Set
   steering/follow-up delivery to `"all"` at the agreed scope and enable codemode
   while preserving the effective existing tool selection. Pi tool arrays are not
   generic mergeable lists: plain names replace the inherited selection; only
   `+name`/`-name` modifiers adjust it, in order. An intentional `[]` disables all
   built-in tools (not extension/SDK tools); changing it to `["+codemode"]` restores
   the ordinary built-ins too. For that case preserve the empty built-in selection
   with `["codemode"]`, not a blind append. Preserve existing plain selections or
   modifier intent and reconcile any `-codemode` deliberately. Project settings
   and CLI `--tools`, `--no-tools` or `--no-builtin-tools` can change the result;
   resolve them before editing. Preserve unrelated model/provider choices,
   packages, auth/MCP configuration and personal preferences. Do not rewrite
   other arrays using this tool-selection rule.
5. **Review and verify before user-controlled reload.** Show only changed guidance
   and fields, with unrelated ownership preserved. Validate JSON, inspect `pi list`
   and `pi config` discovery, confirm unique extension/skill owners and resolve the
   effective tools for the intended launch—not just the stored array. Confirm
   codemode's built-in extension is available and enabled. Use an isolated scratch
   SDK/discovery check when appropriate; no model or service call is needed to
   verify configuration. Leave reload/restart to the user's explicit choice after
   active work/children and concurrent session writers are safe. A settings edit
   does not prove a running process adopted it; stock Pi's in-process `/reload`
   enables newly added tools but does not fully reset tool selection. Normal native
   host-managed `/reload` replaces the process; arbitrary same-process extension
   reload during command dispatch is unsupported.

Installing resources does not launch a workflow or authorize its effects.
Research, Plan, Review and Deliver retain their methodology and permission
boundaries; workflow progress is reported metadata, not verified success.

Resources originated in [agent-stuff](https://github.com/seongju0/agent-stuff)
and retain its [MIT notice](licenses/agent-stuff-MIT.txt), alongside the
[original repository's MIT license](LICENSE).

The extraction source is `seongju0/pi-chat` (formerly `seongju0/pi-kit`, GitHub repository ID 1496399275), commit
`9b3e1ee605b872a2285c5032840f2f36962ef227`, specifically its reviewed
`agent-resources/` tree and resource development support. No chat history,
personal resources or workplace skills are included.

## Development

Use Node 26. Install development dependencies with `npm ci --ignore-scripts`, then run
`npm run typecheck` and `npm test`. Tests use the pinned real Pi SDK, temporary
agent directories and synthetic external boundaries, with no live provider calls.
They exercise copied and npm dry-packed discovery, all extension suites, checkout,
Mermaid and historical session continuation. Set `CONTEXT_PACKAGE_DIR` to an
independent Context checkout to also check explicit discovery interoperability;
Context is not bundled. These checks do not prove live native UI behavior.

Handoff requires installed native configuration, Core labels and
`herdr-chat-host`; a missing dependency must not create an alternate launcher.
The four optional extension sources (`continue`, `move`, `no-sleep`, `view`) are
not enabled by package registration. Defaults remain inert integration sources.
