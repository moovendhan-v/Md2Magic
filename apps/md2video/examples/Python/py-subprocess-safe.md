---
app: md2video
version: 1
title: Avoid shell=True in Python subprocess
format: wide
theme: light
accent: "#7e1890"
transition: dip
voice: bf_emma
music: none
---

# Avoid shell=True in Python subprocess

@use title

Stop command injection by passing argument lists directly

@say Never pass shell=True with formatted strings to subprocess.run; always pass explicit argv lists.

## Key points to watch

@use cards

- :network: No shell hijack: Metacharacters stay plain filenames
- :save: check=True: Raises immediately on non-zero exit
- :file-text: Set timeout: Always bound external CLI calls

@say No shell hijack, Metacharacters stay plain filenames
@say check=True, Raises immediately on non-zero exit
@say Set timeout, Always bound external CLI calls

## Practical example

@use diff

```diff
-subprocess.run(f"ls {folder}", shell=True)
+subprocess.run(["ls", folder], check=True)
```

@say Stop command injection by passing argument lists directly

## Rollout checklist

@use checklist

- [x] No shell hijack verified in staging
- [ ] check=True verified in staging
- [ ] Set timeout verified in staging

@say Confirm no shell hijack and check=true before shipping.
