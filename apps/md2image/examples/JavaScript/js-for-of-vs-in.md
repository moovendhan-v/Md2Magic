---
app: md2image
version: 1
title: for...of vs for...in: Never Mix Them Up
sizes: linkedin, carousel
theme: dark
accent: "#ef8d43"
background: glow
font: mono
---

# for...of vs for...in: Never Mix Them **Up**

@use title
@label JavaScript

Iterate array values with for...of; avoid for...in on arrays

## Copy-paste pattern

@use code
@background plain

```text
for (const v of [10, 20])    -> 10, 20 (values)
for (const k in [10, 20])    -> "0", "1" (string keys!)
```

## Three things to remember

@use cards

- :check: Works async: await cleanly inside for...of loops
- :circle-check: Break support: Exit early unlike .forEach()
- :layers: Objects: Prefer Object.keys/entries over for...in

## Before you ship

@use checklist
@background plain

- [x] Works async checked
- [ ] Break support checked
- [ ] Objects checked

## Save this **JavaScript** note

@use title
@background field

Iterate array values with for...of; avoid for...in on arrays

@button Bookmark for later

```caption
for...in iterates enumerable string keys (including inherited ones); for...of iterates iterable values.

Iterate array values with for...of; avoid for...in on arrays

#forofvsforin #javascript
```
