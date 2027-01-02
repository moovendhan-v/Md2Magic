---
app: md2image
version: 1
title: Catch Weird Inputs with Property-Based Testing
sizes: carousel, slide
theme: dark
accent: "#6f14e1"
background: dots
font: mono
---

# Catch Weird Inputs with Property-Based **Testing**

@use title
@label Testing

Let fast-check or Hypothesis generate 100 nasty strings

## Copy-paste pattern

@use code
@background plain

```text
Property: decode(encode(x)) === x for ANY string x
Finds emojis, newlines, empty strings, huge numbers
```

## Three things to remember

@use cards

- :file-text: Auto shrink: Reports smallest minimal failing input
- :activity: Seed replay: Deterministic seed reproduces CI bug
- :check: Best targets: Parsers, serializers, math, pricing

## Before you ship

@use checklist
@background plain

- [x] Auto shrink checked
- [ ] Seed replay checked
- [ ] Best targets checked

## Save this **Testing** note

@use title
@background field

Let fast-check or Hypothesis generate 100 nasty strings

@button Bookmark for later

```caption
Assert invariants that hold for ANY valid input instead of hand-picking three happy examples.

Let fast-check or Hypothesis generate 100 nasty strings

#propertybasedtesting #fastcheck #hypothesis
```
