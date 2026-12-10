---
name: pr-description
description: Draft the title and description of the PR develop → master in chat, following the PR template.
disable-model-invocation: true
---

# PR description

Read-only: write no files, run no `gh` command. Output in English.

## 1. Base

The base is `origin/master`, as of the human's last `git fetch origin`
(GitHub is not reachable from here), unless the human gives another git ref.
A PR number is not a ref: use `origin/master`.

## 2. Items

Walk `git log --first-parent --format='%H %s' <base>..develop`:

- **Session merge** (`Merge branch 'session/…'`): its items are the change and
  batch branches merged into it:
  `git log --merges --format=%s <commit>^1..<commit>^2 | grep -E "^Merge branch '(feat|fix|chore|docs|content)/"`.
  None: it was a process session, one **Process** item.
- **Other branch merge** (`Merge branch '<type>/<id>'`): one item.
- **Plain commit**: one item, typed by its Conventional Commit prefix.

Describe each item in one line, from:
- a change: `openspec/changes/archive/*-<id>/proposal.md`;
- a content batch: the recipes and ingredients it adds in `content/`;
- anything else: its commit subjects.

## 3. Body

Fill `.github/pull_request_template.md`, omitting empty sections and leaving
the checklist unticked:

| Section | Items |
|---|---|
| Features | `feat` |
| Fixes | `fix` |
| Content | `content` batches |
| Tooling & CI | `chore`, `ci`, `build` |
| Documentation | `docs` |
| Process | process sessions |

## 4. Title

Conventional Commits, at most 72 characters, naming the main topics. Type:
`feat` if there are Features or Content, else `fix` if there are Fixes, else
`chore` if there is Tooling & CI or Process, else `docs`.

## 5. Output

The base used (hash and subject, so a stale fetch shows), the title on one
line, then the body in a `markdown` code block.
