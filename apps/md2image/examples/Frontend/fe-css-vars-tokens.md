---
app: md2image
version: 1
title: Organize Design Tokens in Three Tiny Tiers
sizes: square, linkedin
theme: dark
accent: "#cf6b30"
background: corner
font: bold
---

# Organize Design Tokens in Three Tiny **Tiers**

@use title
@label Frontend

Separate palette colors, semantic roles, and component vars

## Step by step

@use steps
@background plain

1. Fast theme: Swap semantic vars once for dark mode
2. Readable CSS: --text-muted beats guessing #6b7280
3. Easy audit: Consistent spacing & color tokens

## At a glance

@use code

```text
1. Palette:  --blue-600: #2563eb
2. Semantic: --accent: var(--blue-600)
3. Usage:    button { background: var(--accent) }
```

## Quick check

@use checklist
@background plain

- [x] Fast theme checked
- [ ] Readable CSS checked
- [ ] Easy audit checked

## Keep it **simple**

@use punch

```caption
Keep dark mode and rebranding effortless by mapping UI styles strictly to semantic tokens.

Separate palette colors, semantic roles, and component vars

#cssdesigntokens #theming
```
