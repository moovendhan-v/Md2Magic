---
app: md2image
version: 1
title: Accessible Modal Dialog Checklist
sizes: linkedin, x
theme: light
accent: "#8ead25"
background: gradient
font: narrow
---

# Accessible Modal Dialog **Checklist**

@use title
@label React

Focus trap, Escape key, scroll lock, and return focus

## Step by step

@use steps
@background plain

1. Don't DIY: Radix / React Aria nail tricky edge cases
2. Body lock: Prevent background page scroll behind modal
3. Portal mount: Escape parent overflow:hidden

## At a glance

@use code

```text
[x] role="dialog" + aria-modal="true" + title
[x] Focus moves inside & traps Tab cycling
[x] Escape & backdrop close cleanly
[x] Focus returns to trigger button on close
```

## Quick check

@use checklist
@background plain

- [x] Don't DIY checked
- [ ] Body lock checked
- [ ] Portal mount checked

## Keep it **simple**

@use punch

```caption
Use battle-tested primitives like Radix Dialog instead of hand-rolling fragile div overlays.

Focus trap, Escape key, scroll lock, and return focus

#modalaccessibility #radixdialog
```
