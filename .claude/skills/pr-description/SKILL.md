---
name: pr-description
description: Draft the title and description of the PR develop → master in chat, user-facing changes first, with the screenshots to take.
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

- **Session merge** (`Merge branch 'session/…'`): its items are the changes
  squashed into it:
  `git log --format='%(trailers:key=Change,valueonly,separator=%x2C)' <commit>^1..<commit>^2`
  (ignore the empty lines). None: it was a process session, one **Process** item.
- **Other branch merge** (`Merge branch '<type>/<id>'`): one item.
- **Plain commit**: one item, typed by its Conventional Commit prefix.

Describe each item in one line, from:
- a change: `openspec/changes/archive/*-<id>/proposal.md`;
- anything else: its commit subjects.

## 3. Classify

Read `git diff --stat <base>..develop` and, where needed, the diff of the
files the user sees: `src/routes/`, `src/lib/**/*.svelte`, `src/app.css`,
images and fonts (`src/lib/assets/`, `static/`, `*.woff*`, `*.ttf`, `*.otf`).

- **User-facing**: features (new pages, buttons, behaviour), visible fixes,
  visible interface changes (layout, colours, fonts, images, text). Group them
  into a few **visible changes**, each one thing a user would notice.
- **New content** (`content/` batches): only the line "New recipes." (or
  "New ingredients."), no details.
- **Other**: everything else (fixes the user cannot see, refactors,
  tooling, CI, docs, process).

## 4. Body

Fill `.github/pull_request_template.md`:

- **What changes for users**: two to four sentences on what a user can now do
  or will see differently. Then one `###` subsection per visible change: one
  or two sentences, and, when the change shows on screen, a table
  `| Before | After |` with a placeholder per cell:
  `<!-- screenshot <n>: <master|develop>, <path>, <mobile|desktop>, <state> -->`.
  New page: "After" only. Nothing user-facing: write "None." and drop the
  rest.
- **Other changes**: one line per item, prefixed by its kind (`Tooling & CI`,
  `Documentation`, `Process`, `Fix`, `Refactor`).
- Leave the checklist unticked.

## 5. Screenshots

You cannot take them: list them for the human, numbered as the placeholders.
Each: branch, URL path (a real id from `content/` for `[id]` pages), width
(mobile 390 px or desktop 1280 px; both only when the layout differs), and
what to click, scroll or open first. Take only the screenshots that show the
change; skip invisible ones.

Then give the commands to run both versions side by side:
```sh
# after (project checkout, on develop)
npm run dev
# before
git worktree add .worktrees/pr-before origin/master
cd .worktrees/pr-before && npm ci
npm run dev -- --port 5174
# when done
git worktree remove .worktrees/pr-before
```

## 6. Title

`release: X.Y.Z`: choose the version with `docs/git.md`, "Release tags". The
last release is the newest `release:` subject in
`git log --first-parent --format=%s <base>`. Say why you bumped that number and
let the human confirm it.

## 7. Output

The base used (hash and subject, so a stale fetch shows), the title on one
line, the body in a `markdown` code block, then the screenshot list and the
commands.
