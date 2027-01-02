---
app: md2image
version: 1
title: Keep Hooks Fast with Pre-Commit Checks
sizes: carousel, slide
theme: dark
accent: "#4073e7"
background: gradient
font: bold
---

# Keep Hooks Fast with Pre-Commit **Checks**

@use title
@label DevOps

Run quick formatting and secret scans locally before push

## Copy-paste pattern

@use code
@background plain

```text
Pre-commit (<2s): format staged files + secret scan
CI pipeline:      full lint, types, tests, builds
```

## Three things to remember

@use cards

- :layers: Fast or skipped: Slow hooks invite --no-verify
- :gauge: Staged only: Run lint-staged for instant feedback
- :clock: Secret safety: Catch API keys before they ever push

## Before you ship

@use checklist
@background plain

- [x] Fast or skipped checked
- [ ] Staged only checked
- [ ] Secret safety checked

## Save this **DevOps** note

@use title
@background field

Run quick formatting and secret scans locally before push

@button Bookmark for later

```caption
Reserve slow test suites for CI; keep pre-commit under two seconds so developers never skip it.

Run quick formatting and secret scans locally before push

#precommithooks #lintstaged #gitleaks
```
