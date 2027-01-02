---
app: md2video
version: 1
title: Fix Python's Mutable Default Argument Bug
format: square
theme: light
accent: "#7117c4"
transition: slide
voice: bf_emma
music: none
---

# Fix Python's Mutable Default Argument Bug

@use title

Never write def add(item, items=[]) in Python

@say Default lists evaluate once at definition time and leak state across every call.

## Practical example

@use diff

```diff
-def add(item, items=[]):
+def add(item, items: list | None = None):
+    if items is None: items = []
     items.append(item); return items
```

@say Never write def add(item, items=[]) in Python

## Step by step

@use steps

1. Classic trap: Baseline current behavior first.
2. Lint rule: Make the smallest safe change.
3. Applies to dicts: Monitor after rollout.

@say Start by checking classic trap.
@say Apply lint rule carefully.
@say Finish with applies to dicts and watch metrics.

## Remember this

@use cards

- :layers: Classic trap: Shared list persists across requests
- :gauge: Lint rule: Ruff B006 flags it automatically
- :clock: Applies to dicts: Avoid default {} and set() too

@say Classic trap, Shared list persists across requests
@say Lint rule, Ruff B006 flags it automatically
@say Applies to dicts, Avoid default {} and set() too
