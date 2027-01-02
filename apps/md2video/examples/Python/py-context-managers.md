---
app: md2video
version: 1
title: Close Files & Locks with Context Managers
format: tall
theme: dark
accent: "#e2c750"
transition: push
voice: af_heart
music: none
---

# Close Files & Locks with Context Managers

@use title

Guarantee cleanup on exceptions using Python with blocks

@say Wrap files, DB cursors, and temp dirs in with statements so resources never leak on errors.

## Why it matters

@use cards

- :gauge: Always specify utf-8: Avoid platform encoding surprises
- :clock: Exit guaranteed: Runs even if an exception raises
- :refresh-cw: Custom cleanup: Decorate helpers with @contextmanager

@say Always specify utf-8, Avoid platform encoding surprises
@say Exit guaranteed, Runs even if an exception raises
@say Custom cleanup, Decorate helpers with @contextmanager

## Quick snippet

@use code

```python
with open("data.csv", encoding="utf-8") as f:
    rows = list(csv.reader(f))
```

@say Wrap files, DB cursors, and temp dirs in with statements so resources never leak on errors.

## The takeaway

@use words

Guarantee cleanup on exceptions using Python with blocks

@say Keep close files & locks with context managers simple, repeatable, and verified in CI.
