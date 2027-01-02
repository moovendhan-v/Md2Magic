---
app: md2image
version: 1
title: Spread {...obj} Is Only a Shallow Copy
sizes: carousel, blog
theme: light
accent: "#22b92a"
background: grid
font: narrow
---

# Spread {...obj} Is Only a Shallow **Copy**

@use title
@label JavaScript

Stop nested object edits from leaking across state copies

## Copy-paste pattern

@use code
@background plain

```text
const copy = { ...user };
copy.prefs.theme = "light"; // mutates user.prefs too!
Fix: structuredClone(user) or spread nested level
```

## Three things to remember

@use cards

- :activity: Classic bug: Breaks React change detection silently
- :check: Fast shallow: Great for flat single-level updates
- :circle-check: Clone nested: Spread each edited level or structuredClone

## Before you ship

@use checklist
@background plain

- [x] Classic bug checked
- [ ] Fast shallow checked
- [ ] Clone nested checked

## Save this **JavaScript** note

@use title
@background field

Stop nested object edits from leaking across state copies

@button Bookmark for later

```caption
Know that spread copies only top-level keys; use structuredClone when nesting matters.

Stop nested object edits from leaking across state copies

#shallowcopy #spreadoperatorbug #js
```
