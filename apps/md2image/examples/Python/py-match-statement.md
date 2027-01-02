---
app: md2image
version: 1
title: Clean Branching with Python match/case
sizes: carousel, slide
theme: dark
accent: "#d534b7"
background: paper
font: bold
---

# Clean Branching with Python **match/case**

@use title
@label Python

Unpack dicts, tuples, and event objects readably (3.10+)

## Copy-paste pattern

@use code
@background plain

```python
match event:
    case {"type": "paid", "cents": c}: record(c)
    case {"type": "refund"}: notify()
```

## Three things to remember

@use cards

- :database: Concise unpack: Matches shape and binds vars together
- :server: Wildcard last: Add case _: for unknown variants
- :network: Type check: Pairs great with Literal and mypy

## Before you ship

@use checklist
@background plain

- [x] Concise unpack checked
- [ ] Wildcard last checked
- [ ] Type check checked

## Save this **Python** note

@use title
@background field

Unpack dicts, tuples, and event objects readably (3.10+)

@button Bookmark for later

```caption
Use structural pattern matching on tagged payloads instead of deep isinstance chains.

Unpack dicts, tuples, and event objects readably (3.10+)

#pythonmatchcase #patternmatching
```
