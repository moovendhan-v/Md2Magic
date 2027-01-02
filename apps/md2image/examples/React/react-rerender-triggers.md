---
app: md2image
version: 1
title: What Actually Triggers a React Re-Render?
sizes: linkedin, carousel
theme: light
accent: "#29b353"
background: grid
font: clean
---

# What Actually Triggers a React **Re-Render?**

@use title
@label React

Know the three exact causes before optimizing components

## Copy-paste pattern

@use code
@background plain

```text
1. Own state (useState / useReducer) changes
2. Parent re-renders (default cascade)
3. Subscribed Context value reference changes
```

## Three things to remember

@use cards

- :activity: Props myth: Changed props alone follow parent re-render
- :check: Fast default: React renders are cheap — measure first
- :circle-check: Isolate fast: Push ticking timers into small leaf widget

## Before you ship

@use checklist
@background plain

- [x] Props myth checked
- [ ] Fast default checked
- [ ] Isolate fast checked

## Save this **React** note

@use title
@background field

Know the three exact causes before optimizing components

@button Bookmark for later

```caption
A component re-renders only when its state changes, its parent re-renders, or its consumed Context updates.

Know the three exact causes before optimizing components

#reactrerendertriggers #performance
```
