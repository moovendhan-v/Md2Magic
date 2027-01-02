---
app: md2video
version: 1
title: Why to Avoid -target in Daily Runs
format: tall
theme: light
accent: "#981061"
transition: zoom
voice: bm_george
music: none
---

# Why to Avoid -target in Daily Runs

@use title

Stop partial applies from masking broken dependencies

@say Fix root dependencies instead of relying on -target, reserving it strictly for emergency recovery.

## Why it matters

@use cards

- :network: Drift trap: Leaves rest of config unverified
- :save: Hidden bugs: Breaks next full team apply
- :file-text: Use split roots: Better fix for slow large plans

@say Drift trap, Leaves rest of config unverified
@say Hidden bugs, Breaks next full team apply
@say Use split roots, Better fix for slow large plans

## Quick snippet

@use terminal

```console
# Emergency recovery only
$ terraform apply -target=aws_iam_role.fix
```

@say Fix root dependencies instead of relying on -target, reserving it strictly for emergency recovery.

## The takeaway

@use words

Stop partial applies from masking broken dependencies

@say Keep why to avoid -target in daily runs simple, repeatable, and verified in CI.
