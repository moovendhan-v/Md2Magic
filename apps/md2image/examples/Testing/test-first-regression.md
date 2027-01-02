---
app: md2image
version: 1
title: Fix Bugs Permanently with a Failing Test First
sizes: carousel, blog
theme: light
accent: "#145dbd"
background: gradient
font: narrow
---

# Fix Bugs Permanently with a Failing Test **First**

@use title
@label Testing

Four tiny steps ensuring the same ticket never reopens

## Copy-paste pattern

@use code
@background plain

```text
1. Repro user case in automated test
2. Watch test fail for exact reported reason
3. Apply minimal fix until test passes
4. Keep test in CI permanently
```

## Three things to remember

@use cards

- :server: Zero guesswork: Confirms fix truly handles report
- :network: Prevents regression: Future refactors stay guarded
- :save: Cleaner PR: Reviewers verify cause + cure fast

## Before you ship

@use checklist
@background plain

- [x] Zero guesswork checked
- [ ] Prevents regression checked
- [ ] Cleaner PR checked

## Save this **Testing** note

@use title
@background field

Four tiny steps ensuring the same ticket never reopens

@button Bookmark for later

```caption
Prove you reproduced the exact report before touching production code.

Four tiny steps ensuring the same ticket never reopens

#bugregressiontest #tdd
```
