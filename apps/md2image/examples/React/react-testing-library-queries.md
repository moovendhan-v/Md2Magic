---
app: md2image
version: 1
title: Testing Library Query Priority Cheat Sheet
sizes: linkedin, x
theme: dark
accent: "#3c54e2"
background: plain
font: bold
---

# Testing Library Query Priority Cheat **Sheet**

@use title
@label React

Pick accessible queries mirroring how real users interact

## Step by step

@use steps
@background dots

1. Catches a11y bugs: Missing button label fails test
2. Survives CSS: Redesigns never break queries
3. Async wait: Use findByRole for appearing elements

## At a glance

@use code

```text
1. getByRole (best — verifies ARIA & label)
2. getByLabelText / getByPlaceholderText
3. getByText
4. getByTestId (last resort only)
```

## Quick check

@use checklist
@background dots

- [x] Catches a11y bugs checked
- [ ] Survives CSS checked
- [ ] Async wait checked

## Keep it **simple**

@use punch

```caption
Prefer getByRole and getByLabelText over brittle data-testid selectors.

Pick accessible queries mirroring how real users interact

#testinglibrarygetbyrole #react
```
