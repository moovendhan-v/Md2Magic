---
app: md2image
version: 1
title: Conventional Commits and SemVer
sizes: linkedin, x
theme: light
accent: "#991b1b"
background: dots
font: clean
---

# **Conventional Commits**<br>and SemVer

@use title
@label Git & Releases

Write commit prefixes that automate your release notes

## Map prefix to version bump

@use compare
@background plain

| Commit prefix | SemVer bump | Example |
| --- | --- | --- |
| fix: | Patch (0.0.1) | fix: handle empty list |
| feat: | Minor (0.1.0) | feat: add dark mode |
| feat!: / BREAKING | Major (1.0.0) | feat!: drop v1 auth |
| chore: / docs: | None | docs: fix typo |

## Clear commit template

@use code

```text commit.txt
feat(billing): add retry button for failed invoices

Allows admins to re-trigger webhooks without calling support.
```

## Why teams adopt it

@use cards

- :file-text: Auto changelogs: Release notes generate straight from Git
- :tag: Predictable SemVer: Consumers know what breaks on upgrade
- :search: Faster git log: Scan features vs fixes at a glance

## Quick tips

@use checklist
@background plain

- [x] Explain why in the body, not just what
- [x] Squash noisy WIP commits on PR merge

## Clear commits, **calm releases**

@use title
@background field

Consistent commit titles help both your teammates and your release automation.

@button Save this Git cheat sheet

```caption
Pairing Conventional Commits with squash merges keeps main history scannable and lets tools compute patch, minor, or major releases automatically.

#git #semver #devops #opensource
```
