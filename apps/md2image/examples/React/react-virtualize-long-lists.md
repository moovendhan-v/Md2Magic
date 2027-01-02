---
app: md2image
version: 1
title: Virtualize 1,000+ Row Lists for 60fps
sizes: story, instagram
theme: dark
accent: "#27ce38"
background: dots
font: mono
---

# Virtualize 1,000+ Row Lists for **60fps**

@use title
@label React

Render only visible rows inside huge logs and tables

## Step by step

@use steps
@background plain

1. Measure first: Skip virtualization under ~100 rows
2. Sticky headers: Keep column names visible while scrolling
3. Keyboard check: Ensure search/scroll-to-item still works

## At a glance

@use code

```text
10,000 rows in DOM -> sluggish paint & scroll
~25 visible rows   -> silky 60fps scrolling
```

## Quick check

@use checklist
@background plain

- [x] Measure first checked
- [ ] Sticky headers checked
- [ ] Keyboard check checked

## Keep it **simple**

@use punch

```caption
Adopt TanStack Virtual when long tables start lagging scroll or memory on mobile devices.

Render only visible rows inside huge logs and tables

#tanstackvirtual #listvirtualization
```
