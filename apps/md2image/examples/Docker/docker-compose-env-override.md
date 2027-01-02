---
app: md2image
version: 1
title: Layer Local Overrides with compose.override.yaml
sizes: square, linkedin
theme: dark
accent: "#3529d6"
background: corner
font: mono
---

# Layer Local Overrides with **compose.override.yaml**

@use title
@label Docker

Customize dev ports without editing shared team YAML

## Step by step

@use steps
@background plain

1. Clean git status: Zero accidental local port commits
2. Auto loaded: docker compose up merges both files
3. Explicit prod: Pass -f compose.yaml -f compose.prod.yaml

## At a glance

@use code

```text
compose.yaml          -> committed team baseline
compose.override.yaml -> auto-merged local ports/volumes
```

## Quick check

@use checklist
@background plain

- [x] Clean git status checked
- [ ] Auto loaded checked
- [ ] Explicit prod checked

## Keep it **simple**

@use punch

```caption
Keep production-like defaults in compose.yaml and personal tweaks in gitignored overrides.

Customize dev ports without editing shared team YAML

#composeoverrideyaml #dockercompose
```
