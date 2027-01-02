---
app: md2video
version: 1
title: Protect main with Required CI Checks
format: wide
theme: light
accent: "#57b918"
transition: wipe
voice: bm_george
music: none
---

# Protect main with Required CI Checks

@use title

Stop unreviewed or broken code from hitting production

@say Require passing tests, code review approval, and linear up-to-date branches on main.

## Key points to watch

@use cards

- :file-text: Zero oops push: Stops direct accidental main pushes
- :activity: Fast rollback: Every commit on main built green
- :check: Enforce admins: Apply rules consistently to everyone

@say Zero oops push, Stops direct accidental main pushes
@say Fast rollback, Every commit on main built green
@say Enforce admins, Apply rules consistently to everyone

## Practical example

@use code

```text
Required PR reviews: 1+
Required status checks: test, lint, build
Block force pushes & deletions
```

@say Stop unreviewed or broken code from hitting production

## Rollout checklist

@use checklist

- [x] Zero oops push verified in staging
- [ ] Fast rollback verified in staging
- [ ] Enforce admins verified in staging

@say Confirm zero oops push and fast rollback before shipping.
