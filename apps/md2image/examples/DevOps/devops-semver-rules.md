---
app: md2image
version: 1
title: Semantic Versioning (MAJOR.MINOR.PATCH) Guide
sizes: square, linkedin
theme: light
accent: "#c42123"
background: corner
font: clean
---

# Semantic Versioning (MAJOR.MINOR.PATCH) **Guide**

@use title
@label DevOps

Communicate breaking changes honestly to library users

## Step by step

@use steps
@background plain

1. 0.x note: Pre-1.0 signals APIs may still evolve
2. Keep changelog: Summarize impact for upgraders
3. Never break patch: Consumers expect safe auto-bumps

## At a glance

@use code

```text
MAJOR (2.0.0): breaking API changes
MINOR (1.1.0): new backward-compatible features
PATCH (1.0.1): backward-compatible bug fixes
```

## Quick check

@use checklist
@background plain

- [x] 0.x note checked
- [ ] Keep changelog checked
- [ ] Never break patch checked

## Keep it **simple**

@use punch

```caption
One clear visual reference showing when to bump 1.0.0 vs 0.1.0 vs 0.0.1.

Communicate breaking changes honestly to library users

#semver #majorminorpatch
```
