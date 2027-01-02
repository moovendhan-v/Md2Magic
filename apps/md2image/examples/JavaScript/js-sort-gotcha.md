---
app: md2image
version: 1
title: Why [10, 2, 1].sort() Returns [1, 10, 2]
sizes: instagram, linkedin
theme: light
accent: "#0d9c44"
background: glow
font: narrow
---

# Why [10, 2, 1].sort() Returns [1, 10, **2]**

@use title
@label JavaScript

Always pass a numeric comparator to sort() / toSorted()

## Key takeaways

@use cards
@background plain

- :tag: Strings locale: Use a.localeCompare(b) for text
- :database: Immutable win: Prefer toSorted() to avoid mutating
- :server: Dates too: Sort by a.getTime() - b.getTime()

## Quick reference

@use code

```diff
-[10, 2, 1].sort();
+[10, 2, 1].toSorted((a, b) => a - b);
```

## Action checklist

@use checklist
@background plain

- [x] Strings locale checked
- [ ] Immutable win checked
- [ ] Dates too checked

## Save this **JavaScript** note

@use title
@background field

Always pass a numeric comparator to sort() / toSorted()

@button Bookmark for later

```caption
Default sort converts elements to UTF-16 strings — pass (a, b) => a - b for numbers.

Always pass a numeric comparator to sort() / toSorted()

#arraysortnumberbug #tosorted
```
