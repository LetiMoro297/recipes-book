## 1. Remove the ADR

- [x] 1.1 Delete `docs/adr/0004-photos-in-git.md`
- [x] 1.2 `docs/content.md`: drop the ADR link from the Photos bullet
- [x] 1.3 `grep -rIn "ADR 0004\|0004-photos" docs README.md openspec/specs AGENTS.md .claude src e2e` finds only `docs/roadmap.md`; run the local checks (formatting)
