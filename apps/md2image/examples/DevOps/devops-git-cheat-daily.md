---
app: md2image
version: 1
title: Ten Git Commands Every Developer Needs Daily
sizes: linkedin, x
theme: light
accent: "#3b1f93"
background: plain
font: narrow
---

# Ten Git Commands Every Developer Needs **Daily**

@use title
@label DevOps

Status, switch, restore, stash, rebase, cherry-pick, bisect

## Step by step

@use steps
@background dots

1. Modern UX: switch/restore separate branches from files
2. Safe force: Always --force-with-lease, never --force
3. Check staged: Review git diff --staged before commit

## At a glance

@use code

```text
git switch -c feat/x       git restore file.ts
git stash push -m "wip"    git cherry-pick <sha>
git diff --staged          git log --oneline -n 10
```

## Quick check

@use checklist
@background dots

- [x] Modern UX checked
- [ ] Safe force checked
- [ ] Check staged checked

## Keep it **simple**

@use punch

```caption
One clean desk reference using modern git switch and git restore instead of overloaded checkout.

Status, switch, restore, stash, rebase, cherry-pick, bisect

#gitcheatsheet #gitswitchrestore
```
