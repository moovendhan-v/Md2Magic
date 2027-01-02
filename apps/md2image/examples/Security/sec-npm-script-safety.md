---
app: md2image
version: 1
title: Inspect Unfamiliar package.json Scripts
sizes: linkedin, carousel
theme: light
accent: "#912170"
background: plain
font: clean
---

# Inspect Unfamiliar package.json **Scripts**

@use title
@label Security

Check preinstall and postinstall hooks on new packages

## Copy-paste pattern

@use code
@background dots

```text
Check before trusting new tool:
- Does it have preinstall / postinstall?
- Official repo link & active maintainers?
- Minimal transitive dependency tree?
```

## Three things to remember

@use cards

- :save: CI flag: Consider --ignore-scripts where feasible
- :file-text: Allow-list: Only enable native builds you explicitly trust
- :activity: Lockfile review: Watch unexpected URL changes

## Before you ship

@use checklist
@background dots

- [x] CI flag checked
- [ ] Allow-list checked
- [ ] Lockfile review checked

## Save this **Security** note

@use title
@background field

Check preinstall and postinstall hooks on new packages

@button Bookmark for later

```caption
Audit install lifecycle scripts and pin dependencies before running npm install in privileged environments.

Check preinstall and postinstall hooks on new packages

#npmpostinstall #supplychain #security
```
