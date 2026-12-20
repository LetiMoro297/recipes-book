## 1. Remove the ADR

- [ ] 1.1 Delete `docs/adr/0004-photos-in-git.md`
- [ ] 1.2 `docs/content.md`: drop the ADR link from the Photos bullet
- [ ] 1.3 `grep -rn 0004 docs README.md openspec/specs AGENTS.md .claude` finds only `docs/roadmap.md`; run the local checks (formatting)
