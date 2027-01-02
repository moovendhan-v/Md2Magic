---
app: md2image
version: 1
title: Build Truly Reusable Cards with Container Queries
sizes: linkedin, x
theme: dark
accent: "#a435e9"
background: plain
font: mono
---

# Build Truly Reusable Cards with Container **Queries**

@use title
@label Frontend

Style components by parent width, not only viewport width

## Step by step

@use steps
@background dots

1. Portable UI: Same card fits sidebars, modals, and pages
2. Cleaner CSS: Fewer fragile page-level overrides
3. Modern safe: Supported across all current browsers

## At a glance

@use code

```css
.wrap { container-type: inline-size; }
@container (min-width: 480px) { .card { display: flex; } }
```

## Quick check

@use checklist
@background dots

- [x] Portable UI checked
- [ ] Cleaner CSS checked
- [ ] Modern safe checked

## Keep it **simple**

@use punch

```caption
Use @container so a card adapts cleanly whether placed inside a narrow sidebar or wide grid.

Style components by parent width, not only viewport width

#csscontainerqueries #container
```
