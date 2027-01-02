---
app: md2video
version: 1
title: Find the Exact Breaking Commit with git bisect
format: wide
theme: dark
accent: "#e1b233"
transition: dip
voice: am_michael
music: none
---

# Find the Exact Breaking Commit with git bisect

@use title

Binary-search 100 commits in 7 steps to pinpoint a bug

@say Use git bisect with an automated test command to locate regressions effortlessly.

## Key points to watch

@use cards

- :server: Logarithmic speed: 128 commits takes only 7 steps
- :network: Fully automated: Runs your repro script per step
- :save: Always finish: Run git bisect reset when done

@say Logarithmic speed, 128 commits takes only 7 steps
@say Fully automated, Runs your repro script per step
@say Always finish, Run git bisect reset when done

## Practical example

@use terminal

```console
$ git bisect start HEAD v1.4.0
$ git bisect run npm test
```

@say Binary-search 100 commits in 7 steps to pinpoint a bug

## Rollout checklist

@use checklist

- [x] Logarithmic speed verified in staging
- [ ] Fully automated verified in staging
- [ ] Always finish verified in staging

@say Confirm logarithmic speed and fully automated before shipping.
