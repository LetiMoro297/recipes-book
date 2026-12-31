# Shared device

Rules for a computer also used for other projects (`RECIPES_DEVICE=shared`).
They add to `AGENTS.md` and win over it.

## ⚠️ Non-negotiable rule: never modify anything outside this repository

- **Never** create, modify, move or delete anything outside this repository
  (global configuration, home directory, other projects, system settings, global
  installs, temporary directories, ...) without the human's **explicit permission,
  asked before every single operation**. A permission never extends to similar
  operations later.
- If unsure whether an operation touches something outside the repository, treat
  it as if it does and ask.
- Enforced in the git-ignored `.claude/settings.local.json` of the project
  checkout: agents cannot read or write outside the working directories.
- Tools that write outside the repository during normal use (caches, downloads)
  are decided case by case with the human; where possible they are configured to
  write inside the repository, in git-ignored directories.

The only exceptions approved by the human:
- The internal state of the runtime that comes with running agents: bb's, or
  the session transcripts of Claude Code in `~/.claude/`.
- **Agent prompt files** written by the Orchestrator in the briefs folder of
  its runtime (`docs/agents/runtimes/`).
- **Temporary files** in `$TMPDIR` (never `/tmp` directly): only files needed
  for the task at hand, deleted when done. Every final message of a spawned
  agent (hand-over or question), and the Orchestrator's closing summary, ends
  with `Temporary files: none left` or the list of those left and why.

## Worktrees

`<worktrees>` is `.worktrees/` in the project checkout, not
`.claude/worktrees/`.

## Local settings file

`.claude/settings.local.json`, in the project checkout, is written by hand and
never committed. Claude Code reads it in every worktree too. The file of the same
name in a session worktree holds only `promptCacheTtl` and adds to this one.

Template: `.claude/settings.local.example.json`, with the values of a shared
device in bb.

## Caches

With `RECIPES_DEVICE=shared` the project's scripts keep the caches, settings
and temporary files of Cloudflare's tools and Playwright in `.cache/`, and stop
if `~/.wrangler` exists. Where the variable is not set, as in the human's own
terminal, they read it from the local settings file. The npm cache is in
`.cache/npm` (`.npmrc`).

## Browser tests on macOS

In the agents' sandbox no browser starts: Chromium exits with
`bootstrap_check_in … MachPortRendezvousServer …: Permission denied (1100)`;
WebKit hangs until the launch timeout, with
`Connection Invalid error for service com.apple.hiservices-xpcservice`. Outside
it macOS may write under `~/Library`: an agent runs them only when the human
asks, each time.
