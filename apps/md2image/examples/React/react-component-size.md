---
app: md2image
version: 1
title: Keep React Components Small & Focused
sizes: linkedin, carousel
theme: light
accent: "#67d016"
background: corner
font: narrow
---

# Keep React Components Small & **Focused**

@use title
@label React

Split files when a component mixes fetching, logic, and UI

## Copy-paste pattern

@use code
@background plain

```text
1. Data / state hook (useOrders)
2. Pure helper logic (formatTotal)
3. Small readable UI components (<150 lines)
```

## Three things to remember

@use cards

- :gauge: Easier tests: Pure helpers test in 1ms
- :clock: Cleaner diffs: Smaller focused PR reviews
- :refresh-cw: Don't shatter: Wait to split tiny cohesive views

## Before you ship

@use checklist
@background plain

- [x] Easier tests checked
- [ ] Cleaner diffs checked
- [ ] Don't shatter checked

## Save this **React** note

@use title
@background field

Split files when a component mixes fetching, logic, and UI

@button Bookmark for later

```caption
Extract clear data hooks and focused presentational sub-components for easier code reviews.

Split files when a component mixes fetching, logic, and UI

#reactcomponentdesign #cleancode
```
