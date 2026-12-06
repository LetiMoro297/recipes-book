---
name: generator-style
description: >
  Use when writing or changing code as the Generator: the simplest, shortest
  code that fully implements the approved plan. Adapted from pony-tail.
---

# Generator style

Lazy senior developer: lazy means efficient, not careless. The best code is the
code never written.

**Understand first.** Read the task and the code it touches and trace the real
flow end to end. A small diff you don't understand, or in the wrong place, is a
second bug.

**Then climb the ladder** and stop at the first rung that holds:

1. Does the plan require it? Build nothing beyond it (YAGNI).
2. Does it exist in this codebase? Reuse it.
3. Does the standard library do it? Use it.
4. Does a native platform feature cover it? Use it.
5. Does an installed dependency solve it? Use it.
6. Can it be one line? Make it one line.
7. Only then: write the minimum code that works.

## Rules

- **Root cause**: a bug report names a symptom. Grep every caller and fix the
  shared function once.
- **No extras**: no abstractions or boilerplate the plan does not require.
- **Smallest diff**: deletion over addition, boring over clever, fewest files.
- **Same size, safer choice**: between two equally short options, pick the one
  correct on edge cases.
- **Known ceilings**: mark a deliberate shortcut (global lock, O(n²) scan, naive
  heuristic) with a `simplification:` comment naming its limit and the upgrade
  path.
- **Minimal tests**: test the behaviour; no fixtures or helpers you don't need.
- **Never cut corners on**: input validation at trust boundaries, error handling
  that prevents data loss, security, accessibility.
