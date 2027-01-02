---
app: md2video
version: 1
title: Run Containers with --read-only
format: wide
theme: light
accent: "#b31e39"
transition: sheet
voice: bf_emma
music: none
---

# Run Containers with --read-only

@use title

Lock container filesystems outside explicit temp dirs

@say Combine --read-only with --tmpfs /tmp to harden standalone services against runtime writes.

## Key points to watch

@use cards

- :file-text: Block droppers: Attackers cannot write persistent files
- :activity: Explicit tmpfs: Grant tiny memory-backed scratch dir
- :check: Test startup: Catch hidden writes early in CI

@say Block droppers, Attackers cannot write persistent files
@say Explicit tmpfs, Grant tiny memory-backed scratch dir
@say Test startup, Catch hidden writes early in CI

## Practical example

@use terminal

```console
$ docker run --read-only --tmpfs /tmp api:prod
```

@say Lock container filesystems outside explicit temp dirs

## Rollout checklist

@use checklist

- [x] Block droppers verified in staging
- [ ] Explicit tmpfs verified in staging
- [ ] Test startup verified in staging

@say Confirm block droppers and explicit tmpfs before shipping.
