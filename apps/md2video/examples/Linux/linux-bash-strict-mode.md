---
app: md2video
version: 1
title: Start Bash Scripts with set -euo pipefail
format: square
theme: dark
accent: "#df4957"
transition: cut
voice: am_michael
music: none
---

# Start Bash Scripts with set -euo pipefail

@use title

Stop failed commands from continuing silently in CI

@say Add strict flags at line 2 of every shell script so errors, unset vars, and pipe failures stop immediately.

## Practical example

@use code

```bash
#!/usr/bin/env bash
set -euo pipefail
```

@say Stop failed commands from continuing silently in CI

## Step by step

@use steps

1. -e exits fast: Baseline current behavior first.
2. -u catches typos: Make the smallest safe change.
3. pipefail: Monitor after rollout.

@say Start by checking -e exits fast.
@say Apply -u catches typos carefully.
@say Finish with pipefail and watch metrics.

## Remember this

@use cards

- :refresh-cw: -e exits fast: Stops on first failing command
- :eye: -u catches typos: Fails on unset variable names
- :tag: pipefail: Catches errors before a | pipe

@say -e exits fast, Stops on first failing command
@say -u catches typos, Fails on unset variable names
@say pipefail, Catches errors before a | pipe
