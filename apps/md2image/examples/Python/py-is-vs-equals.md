---
app: md2image
version: 1
title: == vs `is` in Python: Never Confuse Them
sizes: linkedin, x
theme: light
accent: "#cb1a4a"
background: corner
font: narrow
---

# == vs `is` in Python: Never Confuse **Them**

@use title
@label Python

Use `is` strictly for None, True, and False singletons

## Step by step

@use steps
@background plain

1. CPython trap: Small ints cache, large ints fail `is`
2. Fast check: `is None` skips custom __eq__ methods
3. Lint clean: Ruff catches == None automatically

## At a glance

@use code

```diff
-if user == None:
+if user is None:
```

## Quick check

@use checklist
@background plain

- [x] CPython trap checked
- [ ] Fast check checked
- [ ] Lint clean checked

## Keep it **simple**

@use punch

```caption
Value equality uses ==; object identity uses `is` — integers and strings can fail identity checks.

Use `is` strictly for None, True, and False singletons

#pythonisvs #nonecheck
```
