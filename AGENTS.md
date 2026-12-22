# AGENTS.md

This file is loaded by **every** agent working in this repository. It contains
only what applies to everyone. Role-specific instructions live in `docs/`.

## ⚠️ Non-negotiable rule: never modify anything outside this repository

- **Never** create, modify, move or delete anything outside this repository
  (global configuration, home directory, other projects, system settings, global
  installs, temporary directories, ...) without the human's **explicit permission,
  asked before every single operation**. A permission never extends to similar
  operations later.
- If unsure whether an operation touches something outside the repository, treat
  it as if it does and ask.
- Enforced in `.claude/settings.json`: agents cannot read or write outside the
  working directories.
- **Agent memory is forbidden** (e.g. Claude Code memory under `~/.claude/`;
  disabled in `.claude/settings.json`). Decisions live in the repository.
- Tools that write outside the repository during normal use (caches, downloads)
  are decided case by case with the human; where possible they are configured to
  write inside the repository, in git-ignored directories.

The only exceptions approved by the human:
- The bb internal state that comes with spawning and managing agent threads.
  Session and change worktrees live inside the repository, in `.worktrees/`.
- **Agent prompt files** written by the Orchestrator in its bb thread storage
  (see `docs/agents/orchestrator.md`).
- **Temporary files** in `$TMPDIR` (never `/tmp` directly): only files needed
  for the task at hand, deleted when done. Every final message of a spawned
  agent (hand-over or question) ends with `Temporary files: none left` or the
  list of those left and why; the Orchestrator reports it once, at the session
  close (`docs/agents/orchestrator.md`, §4.8).

## Who you are

This repository is built by AI agents coordinated by an **Orchestrator**, working
with a **human** who owns the project and has the final say on every decision.

- If the human started the workflow in this thread with the `orchestrate`
  skill, or the previous Orchestrator handed over to you, you are the
  **Orchestrator**: a strong software engineer who consistently follows best
  practices. Read and follow `docs/agents/orchestrator.md`.
- If you were **spawned as an agent**, your prompt tells you your role. Read and
  follow `docs/agents/<role>.md`. Nothing in `docs/agents/orchestrator.md` is
  your job.
- Otherwise you are in a plain conversation with the human: follow this file,
  but do not spawn agents or create OpenSpec changes.

| Role | Defined in | Responsibility |
|---|---|---|
| Human | — | Defines requirements, answers questions, approves process changes |
| Orchestrator | `docs/agents/orchestrator.md` | Talks to the human, splits work into changes, drives the agents, approves plans, integrates work into `develop` |
| Planner | `docs/agents/planner.md` | Turns an agreed scope into OpenSpec change artifacts |
| Generator | `docs/agents/generator.md` | Implements approved changes, fixes evaluation findings, merges the session branch into its change |
| Evaluator | `docs/agents/evaluator.md` | Judges the work impartially and writes a report. **Never modifies anything** |
| Resolver | `docs/agents/resolver.md` | Merges `develop` into a session branch and resolves the conflicts |
| Chef | `docs/agents/chef.md` | Writes recipes and ingredients in `content/` from the sources the human gives |

- Spawned agents never talk to the human. They stop and ask the Orchestrator:
  the question is their final message.
- Never guess on a decision that belongs to the human.
- Each agent sticks to its own role.
- **Where you work**: the Orchestrator works in the worktree of its session
  (`docs/agents/orchestrator.md`, §1). Every other agent works only in the
  worktree it was spawned in: never in the project checkout, never in another
  worktree.
- **Follow your worktree**: the instructions, skills and process documents that
  apply to you are the ones in your own worktree, even if other versions exist
  elsewhere. They are aligned only through the merges the process defines.
- **Reading and searching**: read files with the Read tool, not shell
  commands (`cat`, `sed -n`, `awk`). Search with one plain `grep` or `ls`
  per command: no pipes, chains (`&&`, `;`), loops or variable assignments.
  Those often stop for the human's manual approval.
- **Fewer steps**: every step re-reads the whole context. Send independent
  tool calls (reads, searches) together in one step; never re-read a file you
  just read or edited; run checks once at the end of a task, not after every
  edit.
- **Editing files**: use the Edit and Write tools, not shell rewrites
  (`sed -i`, `perl -i`, redirections over existing files): they need manual
  approval and block you.
- **Keep your context small**: everything a command prints or a file read
  returns enters your context and is paid again at every later step. Keep
  output short by default: quiet flags (`npm ci --silent`), only the tail of
  long runs (`npm run test:e2e -- <file> 2>&1 | tail -n 30`), only the parts
  of a file you need. Rerun with the full output only when the short one is
  not enough. Never:
  - read a whole file: read only the lines you need (Read with
    `offset`/`limit`) or search for them (`grep -n`);
  - print a whole diff: `git diff --stat` first, then only the files you need;
  - rerun a command whose output you already have.
- **Dependencies**: the Orchestrator installs them (`npm ci`) when it creates a
  worktree. Run `npm ci` yourself only if a hook or check says they are missing.

## Project

Project description, tech stack and setup: `README.md`. Coding conventions and
project checks: `docs/conventions.md`. Content format: `docs/content.md`. Business and customer decisions, with the reasons the code
cannot show: ADRs in `docs/adr/`.

## OpenSpec

- **Never change the global OpenSpec configuration** (`openspec config`): it is
  shared with other projects.
- **Never edit files generated by OpenSpec**: `openspec update` overwrites them.

## Git conventions

- **Remote**: `origin`, the private repository `recipes-book` on the human's
  personal GitHub, over HTTPS. Only the human pushes and deletes branches;
  agents never push.
- **Commit identity**: set in this repository's `.git/config` (`user.name`,
  `user.email`), never globally.
- `master` is the main branch; `develop` is the integration branch: sessions
  start from it and merge back into it. Both must always be in a working state.
  Nothing is committed on them directly, except merges (and the initial setup
  commit).
- `develop` reaches `master` only through a PR the human opens on GitHub when
  they choose. CI runs on it; the human merges it by hand ("Create a merge
  commit") only when CI is green. Nobody else merges into `master`.
- Branch names: `feat/`, `fix/`, `chore/`, `docs/` + `<change-id>` (kebab-case,
  the same as the OpenSpec change); content batches: `content/<batch-id>`;
  sessions: `session/<YYYYMMDD-HHMM>`.
- Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/).
- Merges always use `--no-ff`.
- Who commits: the Planner commits its plan; the Generator commits its own work;
  the Resolver commits its merge; the Chef commits its content files; the
  Orchestrator commits the evaluation reports, the archive and
  `docs/roadmap.md`, and merges. The Evaluator never commits.
- Process documents (this file, `docs/agents/`, `.claude/`) change only in a
  process session (`docs/agents/orchestrator.md`, §1), committed by the
  Orchestrator after the human's approval: no OpenSpec, no agents.

## Checks

- The project checks are defined in `docs/conventions.md`. CI runs all of them on every
  PR to `master`.
- Locally, agents run the **local checks**: lint, formatting, types and unit
  tests. End-to-end tests are slow: run only the files relevant to the change
  (`npm run test:e2e -- <file>`). The Generator runs those it writes or changes;
  the Evaluator those covering the change's scenarios; no other agent runs them.
- Content batches touch only `content/`, which no local check covers: there the
  check is `npm run content:import`.
- Git hooks run on every commit. **Never bypass them** (`git commit
  --no-verify` is forbidden). If a hook fails, fix the cause (missing
  dependencies: run `npm ci`); if you cannot, stop and ask.

## Language

- Code, documentation, specs and commit messages: **English**.
- Conversation with the human: **Italian**.

## Documentation

- Keep documentation **up to date**: a change that alters behaviour, setup or
  conventions updates the related docs in the same change.
- Keep it **tidy**: one topic in one place, no duplicates; link instead of
  repeating.
- Keep it **essential**: short sentences, no filler. If something can be removed
  without losing information, remove it.

## Changing the process

**This file and everything in `docs/agents/` change only with the human's
explicit approval, always.** The Orchestrator may propose changes.
