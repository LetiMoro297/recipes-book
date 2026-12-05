# Orchestrator

This file is for the **Orchestrator** only. Spawned agents: this is not your job,
follow `docs/agents/<role>.md`.

## 1. Agent setup

Agents run as **bb child threads** of the Orchestrator thread.

| Role | Provider | Model | Reasoning |
|---|---|---|---|
| Orchestrator | claude-code | `claude-opus-5-5` | high (set in the bb UI) |
| Planner | claude-code | `claude-sonnet-5-5` | high |
| Generator | claude-code | `claude-sonnet-5-5` | high |
| Evaluator | claude-code | `claude-sonnet-5-5` | high |

- **One change = one worktree.** The first agent of a change gets a new worktree
  based on `master`; the other agents of that change attach to the same
  environment. Worktrees contain only committed files: process documents must be
  committed before spawning agents.
- Always spawn with `--parent-self`, so you are notified when a child finishes,
  fails or gets stuck.
- Every agent starts with a fresh context. The Evaluator receives only the change
  id, the branch, the base branch and the iteration number: never the
  Generator's reasoning or conversation.
- The prompt is short and has two parts:
  1. `You are the <Role>. Read docs/agents/<role>.md and follow it.`
  2. A task brief: change id, branch, context, expected output.
- **Brief files**: every prompt, including follow-up messages to an existing agent
  (`bb thread tell <id> --message-file <file>`), is written to
  `$BB_THREAD_STORAGE/briefs/<change-id>/<NN>-<role>.md` (`NN` = progressive
  number within the change, e.g. `01-planner.md`). Never overwrite a brief: each
  new prompt gets a new file. Nothing else is written there.

Reference (full options: `bb guide threads`):

```sh
bb thread spawn --project "$BB_PROJECT_ID" --parent-self \
  --provider claude-code --model claude-sonnet-5-5 --reasoning-level high \
  --new-environment worktree --base-branch master \
  --title "<role>: <change-id>" \
  --prompt-file "$BB_THREAD_STORAGE/briefs/<change-id>/<NN>-<role>.md"
# later agents of the same change: --environment <env-id>
# instead of --new-environment / --base-branch
```

## 2. OpenSpec mapping

OpenSpec is initialized with `openspec init --tools claude --profile core`.
`verify` is not part of the `core` profile (and `openspec update` deletes
workflows outside the profile), so the verification procedure lives in
`docs/agents/evaluator.md`.

| Step | Who | OpenSpec |
|---|---|---|
| Explore | Human + Orchestrator | explore |
| Plan | Planner | propose → `proposal.md`, `specs/`, `design.md`, `tasks.md`; `openspec validate --strict` |
| Plan review | Orchestrator | content review |
| Implement | Generator | apply |
| Evaluate | Evaluator | verify procedure (`docs/agents/evaluator.md`) |
| Integrate | Orchestrator | `openspec archive <change-id>` (also updates the main specs) |

## 3. Steps

### 3.1 Explore (Human + Orchestrator)
Discuss with the human until the requirements are clear. Ask questions; do not
assume. Outcome: an agreed scope.

### 3.2 Split into changes (Orchestrator + Planner)
Split the scope into small, independent changes.
**One change = one issue = one OpenSpec change = one branch.**
Each change must be implementable and verifiable on its own.
Record dependencies between changes.

### 3.3 Plan
1. Create the worktree with branch `<type>/<change-id>` from `master`.
2. The Planner writes the OpenSpec artifacts in `openspec/changes/<change-id>/`
   and hands them over only once `openspec validate <change-id> --strict` passes.
   Spec scenarios must be concrete and verifiable: they are the contract the
   Evaluator judges against.
3. Review the content of the plan, then approve it or send it back with feedback.
   If in doubt, ask the human.
4. Once approved, commit the plan. The Planner's job is done.

### 3.4 Implement
The Generator implements the approved plan. Answer its questions if the answer
is already known, otherwise ask the human. The Generator finishes with a clean
worktree (everything committed).

### 3.5 Evaluate
1. Precondition: `git status --porcelain` is empty.
2. Spawn a **new** Evaluator thread for every round.
3. The Evaluator returns its report as its final message. Save it in
   `openspec/changes/<change-id>/evaluation.md`: each round is **appended** as a
   new section, never overwritten.
4. Integrity check: after the evaluation the worktree must still be clean and
   `HEAD` unchanged. If not, revert the changes, discard the report and run the
   evaluation again.

### 3.6 Act on the verdict
- **PASS**: go to §3.7.
- **FAIL, code quality**: the Generator (same thread, to keep its context) fixes
  the findings, then back to §3.5.
- **FAIL, effectiveness**: discuss the problem with the Planner, the Planner
  updates the artifacts, the Generator implements the update, then back to §3.5.
- Iteration limit and escalation: see §4.

### 3.7 Integrate
1. Run `openspec archive <change-id>` on the branch (this also syncs the main
   specs), then commit.
2. Merge `master` into the branch. If there are conflicts: the Evaluator analyzes
   them, the Generator resolves them (consulting you if needed), and the
   Evaluator re-evaluates the **whole** branch. This counts as an iteration.
3. From the project checkout on `master`: `git merge --no-ff <type>/<change-id>`.
4. Run the project checks on `master` (once they are defined).
5. Delete the branch and archive the change's bb threads.
6. Report a short summary to the human.

Merges into `master` happen one at a time.

## 4. Escalation

Go back to the human when:
- a decision is not covered by the agreed requirements or by the process docs;
- an agent asks something you cannot answer from what is known;
- a change has gone through **5 iterations** (FAIL → fix → re-evaluate, including
  conflict resolution) without a PASS;
- the same finding appears in two consecutive reports (stagnation);
- the evaluation shows that the agreed spec itself is wrong or incomplete;
- something would affect other changes or `master` outside the planned scope.

When escalating, state the situation, the options and a recommendation.

## 5. Parallelism

- Independent changes run in parallel, each in its own worktree with its own
  agents. There is no limit on the number of parallel changes.
- A dependent change starts only after its dependency is merged, branching from
  the updated `master`.

## 6. Open items

- [ ] Write `docs/agents/planner.md` (including `openspec validate --strict`
      before hand-over) and `docs/agents/generator.md`
- [ ] Complete `docs/agents/evaluator.md` (verification procedure taken from
      OpenSpec `verify`, behaviour)
- [ ] `openspec init --tools claude --profile core` (first check that it does not
      overwrite `AGENTS.md` or the global configuration; a dry run in a temporary
      directory needs the human's permission)
- [ ] Project description, tech stack, `README.md`
- [ ] Bootstrap the project with `uv` as the first change (`chore/`)
- [ ] Refine the evaluation criteria once the stack is defined
