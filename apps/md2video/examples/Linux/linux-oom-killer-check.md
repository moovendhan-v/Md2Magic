---
app: md2video
version: 1
title: Verify If Linux OOM Killer Killed Your App
format: wide
theme: light
accent: "#9a0e67"
transition: wipe
voice: bf_emma
music: none
---

# Verify If Linux OOM Killer Killed Your App

@use title

Check dmesg immediately when a process vanishes silently

@say Read kernel ring buffer logs to confirm Out-Of-Memory kills (exit code 137) right away.

## Key points to watch

@use cards

- :network: Exit 137 clue: 128 + 9 (SIGKILL) often means OOM
- :save: Fix root cause: Profile leak or tune container limit
- :file-text: Keep swap sane: Avoid masking steady memory leaks

@say Exit 137 clue, 128 + 9 (SIGKILL) often means OOM
@say Fix root cause, Profile leak or tune container limit
@say Keep swap sane, Avoid masking steady memory leaks

## Practical example

@use terminal

```console
$ dmesg -T | grep -iE "killed process|out of memory" | tail -n 10
```

@say Check dmesg immediately when a process vanishes silently

## Rollout checklist

@use checklist

- [x] Exit 137 clue verified in staging
- [ ] Fix root cause verified in staging
- [ ] Keep swap sane verified in staging

@say Confirm exit 137 clue and fix root cause before shipping.
