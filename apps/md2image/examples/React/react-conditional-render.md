---
app: md2image
version: 1
title: Clean Conditional Rendering Patterns in JSX
sizes: story, instagram
theme: light
accent: "#d21477"
background: corner
font: clean
---

# Clean Conditional Rendering Patterns in **JSX**

@use title
@label React

Avoid nested ternary pyramids and accidental 0 renders

## Step by step

@use steps
@background plain

1. Early return: Keeps happy-path JSX clean and flat
2. No stray '0': Guard numbers with > 0 or Boolean()
3. Extract helper: Move complex switches to tiny component

## At a glance

@use code

```diff
-{items.length && <List items={items} />}
+{items.length > 0 && <List items={items} />}
```

## Quick check

@use checklist
@background plain

- [x] Early return checked
- [ ] No stray '0' checked
- [ ] Extract helper checked

## Keep it **simple**

@use punch

```caption
Use early returns for page states and explicit booleans before && in JSX.

Avoid nested ternary pyramids and accidental 0 renders

#jsxconditionalrendering #0bug
```
