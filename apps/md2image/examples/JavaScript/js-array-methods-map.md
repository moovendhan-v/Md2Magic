---
app: md2image
version: 1
title: JavaScript Array Methods Visual Cheat Sheet
sizes: linkedin, carousel
theme: dark
accent: "#b6d42b"
background: corner
font: bold
---

# JavaScript Array Methods Visual Cheat **Sheet**

@use title
@label JavaScript

Pick map, filter, reduce, find, some, or every in one glance

## Copy-paste pattern

@use code
@background plain

```text
map()    -> transform each (same length)
filter() -> keep matching (shorter)
find()   -> first match or undefined
some()   -> at least one true?
every()  -> all true?
```

## Three things to remember

@use cards

- :network: Readable code: Right verb documents exact loop goal
- :save: Non-mutating: Chain cleanly without editing source
- :file-text: Short-circuit: find/some stop on first match

## Before you ship

@use checklist
@background plain

- [x] Readable code checked
- [ ] Non-mutating checked
- [ ] Short-circuit checked

## Save this **JavaScript** note

@use title
@background field

Pick map, filter, reduce, find, some, or every in one glance

@button Bookmark for later

```caption
Stop reaching for reduce when map, filter, or Object.groupBy expresses intent more clearly.

Pick map, filter, reduce, find, some, or every in one glance

#jsarraymethods #mapfilterfindsome
```
