---
app: md2video
version: 1
title: Enforce fmt and validate in Pre-Commit
format: wide
theme: light
accent: "#aa911d"
transition: wipe
voice: bf_emma
music: none
---

# Enforce fmt and validate in Pre-Commit

@use title

Catch formatting diffs and syntax typos before pushing

@say Run terraform fmt -check and validate automatically on every pull request and local commit.

## Key points to watch

@use cards

- :database: Zero style debates: Consistent indentation repo-wide
- :server: Fast gate: Runs locally in under a second
- :network: No creds needed: Pass -backend=false in CI validate

@say Zero style debates, Consistent indentation repo-wide
@say Fast gate, Runs locally in under a second
@say No creds needed, Pass -backend=false in CI validate

## Practical example

@use terminal

```console
$ terraform fmt -check -recursive
$ terraform validate
```

@say Catch formatting diffs and syntax typos before pushing

## Rollout checklist

@use checklist

- [x] Zero style debates verified in staging
- [ ] Fast gate verified in staging
- [ ] No creds needed verified in staging

@say Confirm zero style debates and fast gate before shipping.
