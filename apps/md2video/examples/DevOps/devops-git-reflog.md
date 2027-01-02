---
app: md2video
version: 1
title: Recover Lost Commits with git reflog
format: tall
theme: dark
accent: "#eb1eab"
transition: push
voice: af_heart
music: none
---

# Recover Lost Commits with git reflog

@use title

Undo accidental resets and deleted branches safely

@say Check git reflog to jump back to any commit SHA Git touched in the last thirty days.

## Why it matters

@use cards

- :save: Safety net: Hard resets rarely lose committed work
- :file-text: Stay calm: Inspect HEAD@{n} before running more commands
- :activity: Act soon: Unreachable entries eventually garbage collect

@say Safety net, Hard resets rarely lose committed work
@say Stay calm, Inspect HEAD@{n} before running more commands
@say Act soon, Unreachable entries eventually garbage collect

## Quick snippet

@use terminal

```console
$ git reflog -n 10
$ git checkout -b rescue HEAD@{2}
```

@say Check git reflog to jump back to any commit SHA Git touched in the last thirty days.

## The takeaway

@use words

Undo accidental resets and deleted branches safely

@say Keep recover lost commits with git reflog simple, repeatable, and verified in CI.
