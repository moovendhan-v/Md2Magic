---
app: md2image
version: 1
title: Spot Slow MongoDB COLLSCANs Fast
sizes: linkedin, x
theme: dark
accent: "#9019e6"
background: corner
font: mono
---

# Spot Slow MongoDB COLLSCANs **Fast**

@use title
@label NoSQL

Always verify queries use IXSCAN instead of full collection scans

## Step by step

@use steps
@background plain

1. Ideal ratio: docsExamined close to nReturned
2. In-memory sort: SORT stage signals missing sort index
3. Covered query: totalDocsExamined === 0 wins

## At a glance

@use code

```js
db.orders.find({ userId: 42 }).explain("executionStats")
```

## Quick check

@use checklist
@background plain

- [x] Ideal ratio checked
- [ ] In-memory sort checked
- [ ] Covered query checked

## Keep it **simple**

@use punch

```caption
Check explain('executionStats') for totalDocsExamined versus nReturned ratio.

Always verify queries use IXSCAN instead of full collection scans

#mongodbixscan #collscan #explain
```
