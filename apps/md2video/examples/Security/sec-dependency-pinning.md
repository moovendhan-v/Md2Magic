---
app: md2video
version: 1
title: Review Lockfiles in Security Audits
format: wide
theme: dark
accent: "#49b7d4"
transition: sheet
voice: am_michael
music: none
---

# Review Lockfiles in Security Audits

@use title

Watch new transitive packages on dependency update PRs

@say Enable automated update PRs and inspect diff spikes when a tiny package adds new sub-dependencies.

## Key points to watch

@use cards

- :tag: Spot typosquats: Check package name spelling carefully
- :database: Minimal install: Avoid running unknown postinstalls
- :server: Alert CVEs: Enable GitHub Dependabot security alerts

@say Spot typosquats, Check package name spelling carefully
@say Minimal install, Avoid running unknown postinstalls
@say Alert CVEs, Enable GitHub Dependabot security alerts

## Practical example

@use terminal

```console
$ npm ls --depth=1
$ npx lockfile-lint
```

@say Watch new transitive packages on dependency update PRs

## Rollout checklist

@use checklist

- [x] Spot typosquats verified in staging
- [ ] Minimal install verified in staging
- [ ] Alert CVEs verified in staging

@say Confirm spot typosquats and minimal install before shipping.
