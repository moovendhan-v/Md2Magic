---
app: md2image
version: 1
title: Optimize MongoDB Aggregation Pipelines
sizes: carousel, blog
theme: dark
accent: "#2ab0cb"
background: dots
font: bold
---

# Optimize MongoDB Aggregation **Pipelines**

@use title
@label NoSQL

Put $match and $project first so later stages shrink fast

## Copy-paste pattern

@use code
@background plain

```text
Fast: $match -> $project -> $group -> $sort
Slow: $lookup -> $unwind -> $match
```

## Three things to remember

@use cards

- :file-text: Index early: Only leading $match uses B-tree indexes
- :activity: Project early: Drops heavy fields before RAM sorts
- :check: Watch 100MB: Avoid allowDiskUse hiding missing indexes

## Before you ship

@use checklist
@background plain

- [x] Index early checked
- [ ] Project early checked
- [ ] Watch 100MB checked

## Save this **NoSQL** note

@use title
@background field

Put $match and $project first so later stages shrink fast

@button Bookmark for later

```caption
Push filters ahead of $lookup, $unwind, and $group so MongoDB uses indexes early.

Put $match and $project first so later stages shrink fast

#mongodbaggregation #matchfirst #perf
```
