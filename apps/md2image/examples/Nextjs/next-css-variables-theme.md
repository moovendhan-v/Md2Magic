---
app: md2image
version: 1
title: Build Instant Light/Dark Themes with CSS Vars
sizes: square, linkedin
theme: light
accent: "#23a440"
background: dots
font: narrow
---

# Build Instant Light/Dark Themes with CSS **Vars**

@use title
@label Nextjs

Share design tokens cleanly across Server & Client components

## Step by step

@use steps
@background plain

1. Zero re-render: Pure CSS swap feels instantaneous
2. No hydration flash: Apply attribute in head script
3. Consistent UI: Reuse tokens across charts & borders

## At a glance

@use code

```css
:root { --bg: #fff; --fg: #111; }
[data-theme="dark"] { --bg: #09090b; --fg: #fafafa; }
```

## Quick check

@use checklist
@background plain

- [x] Zero re-render checked
- [ ] No hydration flash checked
- [ ] Consistent UI checked

## Keep it **simple**

@use punch

```caption
Define semantic tokens like --bg and --fg on :root so switching themes skips re-rendering React trees.

Share design tokens cleanly across Server & Client components

#cssvariablesdarkmode #nextjs
```
