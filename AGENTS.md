# AGENTS.md

This file is loaded by **every** agent working in this repository. It contains
only what applies to everyone. Role-specific instructions live in `docs/`.

## Environment

Two environment variables, set on each computer in the git-ignored
`.claude/settings.local.json`, say where you run. Check them first (not with
`printenv`: on macOS it prints only the first name):
`echo "runtime=$RECIPES_RUNTIME device=$RECIPES_DEVICE bb=$BB_THREAD_ID"`.

| Variable | Value | Meaning |
|---|---|---|
| `RECIPES_RUNTIME` | not set or `claude` | Claude Code in a terminal: `docs/agents/runtimes/claude-code.md` |
| | `bb` | bb: `docs/agents/runtimes/bb.md` |
| `RECIPES_DEVICE` | not set | A computer dedicated to this project: no extra rules |
| | `shared` | **Read and follow `docs/agents/devices/shared.md` before anything else** |

- Only the Orchestrator reads the runtime file.
- **Stop and tell the human** if a value is not in the table, or if you run in
  bb (`$BB_THREAD_ID` is set) and `RECIPES_DEVICE` is not set: the local
  settings are missing, and the protections of the device with them.
- **Stop and tell the human** also if the runtime does not match where you run:
  `bb` without `$BB_THREAD_ID`, or `$BB_THREAD_ID` set with any other value. The
  human corrects `RECIPES_RUNTIME` in the local settings.
- `<worktrees>`, in every document: `.claude/worktrees/` in the project
  checkout, unless the device file says otherwise.
- **Agent memory is forbidden** (disabled in `.claude/settings.json`).
  Decisions live in the repository.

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
- **Dependencies**: run `npm ci` only if a hook or check says they are missing.

## Project

Project description, tech stack and setup: `README.md`. Coding conventions and
project checks: `docs/conventions.md`. Content format: `docs/content.md`. Business and customer decisions, with the reasons the code
cannot show: ADRs in `docs/adr/`.

## OpenSpec

- **Never change the global OpenSpec configuration** (`openspec config`): it is
  shared with other projects.
- **Never edit files generated by OpenSpec**: `openspec update` overwrites them.

## Git

- Agents never push.
- Never commit directly on `master` or `develop`.
- Before you create a branch, commit or merge, read `docs/git.md`.

## Checks

- The project checks are defined in `docs/conventions.md`. CI runs all of them on every
  PR to `master`.
- Locally, agents run the **local checks**: lint, formatting, types and unit
  tests. End-to-end tests are slow: run them only if your role file says so, one
  file at a time (`npm run test:e2e -- <file>`).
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

**This file, `docs/git.md` and everything in `docs/agents/` change only with the
human's explicit approval, always.** The Orchestrator may propose changes.

Process documents (those, and `.claude/`) change only in a process session
(`docs/agents/orchestrator.md`, §1), committed by the Orchestrator: no OpenSpec,
no agents.
