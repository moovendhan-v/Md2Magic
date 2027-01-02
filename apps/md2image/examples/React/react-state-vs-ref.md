---
app: md2image
version: 1
title: useState vs useRef Decision Chart
sizes: linkedin, x
theme: dark
accent: "#a947eb"
background: glow
font: mono
---

# useState vs useRef Decision **Chart**

@use title
@label React

Pick re-rendering UI state versus silent mutable boxes

## Step by step

@use steps
@background plain

1. Clean renders: Avoid wasted frames on timer IDs
2. Instant read: ref.current updates synchronously
3. Pure JSX: Don't read/write ref.current while rendering

## At a glance

@use code

```text
Shown in JSX?       -> useState (triggers render)
Timer / DOM / flag? -> useRef   (silent .current)
```

## Quick check

@use checklist
@background plain

- [x] Clean renders checked
- [ ] Instant read checked
- [ ] Pure JSX checked

## Keep it **simple**

@use punch

```caption
Put anything shown on screen in useState; put DOM nodes, timers, and counters invisible to UI in useRef.

Pick re-rendering UI state versus silent mutable boxes

#usestatevsuseref #react
```
