# Runtime: Claude Code in a terminal

How the Orchestrator carries out the operations of
`docs/agents/orchestrator.md` in Claude Code (the default runtime). The human
starts the Orchestrator with `claude` in the project checkout. Every agent is a
separate `claude -p` process started in its worktree. Never use subagents (the
Agent tool) for a role: they start in your directory, not in the change's.

- Needs Claude Code 2.1.277 or later (it reads `AGENTS.md`) and `jq`.
- **Briefs folder** (`<briefs>`): `.cache/briefs/` in the session worktree
  (git-ignored; deleted with the worktree).
- **The terminal stays open** while agents work: they stop with it.
- **Outside the sandbox**: if the sandbox is on, `claude -p` must leave it. If
  that is refused, give the human the exact command to run.

## Move to a worktree
Call `EnterWorktree` with the path of the session worktree; `ExitWorktree` goes
back to the project checkout, keeping the worktree. If those tools are missing
or refused, ask the human to open `claude` in the other directory and hand over
(below).

## Spawn an agent
One Bash call with `run_in_background` and `timeout: 7200000` (2 hours, the
maximum; by default it is stopped after 30 minutes), from the session worktree:
you are notified when it exits.
```sh
(cd <worktrees>/<change-id> && claude -p \
  --model <model> --effort <level> \
  --permission-mode auto --permission-prompts none \
  --name "<role>: <change-id>" --output-format json) \
  < .cache/briefs/<change-id>/<NN>-<role>.md \
  > .cache/briefs/<change-id>/<NN>-<role>.json
```
`<worktrees>` is an absolute path here. Nobody can approve a prompt of a
`claude -p` process: what needs approval is denied, and the agent reports it.
Never use `bypassPermissions` instead.

## Read the final message
```sh
jq -r '.is_error, .session_id, .result' .cache/briefs/<change-id>/<NN>-<role>.json
```
`is_error` true, or an empty file: the run failed, there is no hand-over.

## Send a follow-up
The spawn command, in the same worktree, with `--resume <session_id>` and the
new brief and result file. Same model and level.

## Archive an agent
Nothing to do.

## Tokens
- Agent: `jq .usage` on its last result file. It counts the run, not the final
  context size: mark it `(run)` in `docs/model-ratings.md`.
- Your context and the usage windows: you cannot read them. At every natural
  pause ask the human for `/context` and `/usage`.

## Hand over
Only when no agent is running: they cannot move to another Orchestrator.
Your last message is the command for the human, to run from the project
checkout in a new terminal:
```sh
claude --model <your model> --effort <your level> "Read <session worktree>/.cache/briefs/<session>/<NN>-orchestrator.md and follow it."
```
The brief's first step is to move to the session worktree. If `EnterWorktree`
does not work, the human runs the command from the session worktree instead.
