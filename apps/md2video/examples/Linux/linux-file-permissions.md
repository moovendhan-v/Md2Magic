---
app: md2video
version: 1
title: Read chmod & Ownership Safely (No 777)
format: tall
theme: dark
accent: "#b8ef43"
transition: zoom
voice: af_heart
music: none
---

# Read chmod & Ownership Safely (No 777)

@use title

Apply minimal file permissions instead of chmod 777

@say Use 600 for private keys, 644 for configs, and 755 for executables owned by the right user.

## Why it matters

@use cards

- :gauge: Never 777: Grants every local user write/exec access
- :clock: Digit math: r=4 w=2 x=1 (owner, group, others)
- :refresh-cw: SSH enforces: Refuses keys readable by group/world

@say Never 777, Grants every local user write/exec access
@say Digit math, r=4 w=2 x=1 (owner, group, others)
@say SSH enforces, Refuses keys readable by group/world

## Quick snippet

@use terminal

```console
$ chmod 600 ~/.ssh/id_ed25519
$ chmod 644 config.yaml
```

@say Use 600 for private keys, 644 for configs, and 755 for executables owned by the right user.

## The takeaway

@use words

Apply minimal file permissions instead of chmod 777

@say Keep read chmod & ownership safely (no 777) simple, repeatable, and verified in CI.
