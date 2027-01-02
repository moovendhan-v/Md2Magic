---
app: md2image
version: 1
title: Design All Four Async UI States Every Time
sizes: square, linkedin
theme: dark
accent: "#d27441"
background: grid
font: bold
---

# Design All Four Async UI States Every **Time**

@use title
@label React

Never build only the happy path for fetched data

## Step by step

@use steps
@background plain

1. Better UX: Eliminates confusing blank white screens
2. Zero CLS: Skeleton matches loaded card height
3. Easy review: Check all four states in every PR

## At a glance

@use code

```text
1. Loading  -> skeleton preserving layout height
2. Error    -> clear message + retry button
3. Empty    -> helpful guidance + primary action
4. Loaded   -> crisp scannable content
```

## Quick check

@use checklist
@background plain

- [x] Better UX checked
- [ ] Zero CLS checked
- [ ] Easy review checked

## Keep it **simple**

@use punch

```caption
Account for loading, error, empty, and loaded states explicitly on every screen.

Never build only the happy path for fetched data

#uifourstates #loadingemptyerror
```
