# Runtime: bb

How the Orchestrator carries out the operations of
`docs/agents/orchestrator.md` in bb (`RECIPES_RUNTIME=bb`). Agents run as
**bb child threads** of the Orchestrator thread. Full options:
`bb guide threads`.

- **Briefs folder** (`<briefs>`): `$BB_THREAD_STORAGE/briefs/`.
- **Outside the sandbox**: if bb refuses an operation, give the human the exact
  command to run.

## Move to a worktree
`update_environment_directory`, then end the turn: the new directory applies
from the next one. The same to go back to the project checkout.

## Spawn an agent
```sh
bb thread spawn --project "$BB_PROJECT_ID" --parent-self \
  --provider claude-code --model <model> --reasoning-level <level> \
  --permission-mode auto \
  --environment <worktrees>/<change-id> \
  --section "$(bb thread show "$BB_THREAD_ID" --json | jq -r .thread.sectionId)" \
  --title "<role>: <change-id>" \
  --prompt-file "<briefs>/<change-id>/<NN>-<role>.md"
```
`--environment` takes the absolute path. For a session merge (Resolver and its
Evaluators) it is the session worktree, the title `<role>: session <ts>` and the
brief in `<briefs>/<session>/`. Always use `--parent-self`: you are
notified when a child finishes, fails or gets stuck.

## Read the final message
`bb thread output <id>`, not `bb thread list`.

## Send a follow-up
`bb thread tell <id> --message-file <file>`

## Archive an agent
`bb thread archive <id>`

## Tokens
- Agent, final context size:
  `bb thread context <id> --json | jq .usage.usedTokens`
- Your context and the usage windows, appended to a command you already run,
  never as a call of its own:
  ```sh
  ; bb thread context --self --json | jq .usage.usedTokens; bb settings usage --json | jq -c '.["claude-code"].windows | map({kind, usedPercent, resetsAt})'
  ```

## Hand over
1. Spawn the new Orchestrator in the session worktree, without `--parent-self`:
   ```sh
   bb thread spawn --project "$BB_PROJECT_ID" \
     --provider claude-code --model <your model> --reasoning-level <your level> \
     --environment <session worktree> \
     --section "$(bb thread show "$BB_THREAD_ID" --json | jq -r .thread.sectionId)" \
     --title "orchestrator: session <ts> (<n>)" \
     --prompt-file "<briefs>/<session>/<NN>-orchestrator.md"
   ```
2. Move every running agent to it:
   `bb thread update <child-id> --parent-thread <new-id>`.
3. Your last message: the link to the new thread (`@thread:<new-id>`).
