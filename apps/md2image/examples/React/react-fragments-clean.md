---
app: md2image
version: 1
title: Avoid Wrapper Div Soup with Fragments
sizes: carousel, blog
theme: dark
accent: "#4dc1db"
background: gradient
font: bold
---

# Avoid Wrapper Div Soup with **Fragments**

@use title
@label React

Return sibling elements cleanly without breaking CSS Grid

## Copy-paste pattern

@use code
@background plain

```tsx
return (
  <>
    <dt>{item.title}</dt>
    <dd>{item.value}</dd>
  </>
);
```

## Three things to remember

@use cards

- :layers: Clean HTML: Keeps dl/table/grid markup valid
- :gauge: Key support: Explicit <Fragment key={}> works in maps
- :clock: Lighter DOM: Slightly smaller rendered node trees

## Before you ship

@use checklist
@background plain

- [x] Clean HTML checked
- [ ] Key support checked
- [ ] Lighter DOM checked

## Save this **React** note

@use title
@background field

Return sibling elements cleanly without breaking CSS Grid

@button Bookmark for later

```caption
Use <>...</> (or <Fragment key={id}> inside lists) so extra DOM wrappers never disrupt flex or grid.

Return sibling elements cleanly without breaking CSS Grid

#reactfragment #cssgriddom
```
