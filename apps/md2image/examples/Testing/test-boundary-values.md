---
app: md2image
version: 1
title: Always Test Boundary Values (0, 1, Max, Max+1)
sizes: instagram, linkedin
theme: dark
accent: "#a8d336"
background: paper
font: mono
---

# Always Test Boundary Values (0, 1, Max, **Max+1)**

@use title
@label Testing

Most off-by-one bugs hide right on the edges

## Key takeaways

@use cards
@background plain

- :database: High catch rate: Finds < vs <= mistakes instantly
- :server: Strings too: Empty, whitespace, max length, unicode
- :network: Dates too: Month end, leap day, midnight UTC

## Quick reference

@use code

```text
Input range [1..100]:
Test: 0 (reject), 1 (ok), 100 (ok), 101 (reject)
```

## Action checklist

@use checklist
@background plain

- [x] High catch rate checked
- [ ] Strings too checked
- [ ] Dates too checked

## Save this **Testing** note

@use title
@background field

Most off-by-one bugs hide right on the edges

@button Bookmark for later

```caption
Skip testing five identical middle values — probe empty, zero, one, exact limit, and limit+1.

Most off-by-one bugs hide right on the edges

#boundaryvaluetesting #offbyone
```
