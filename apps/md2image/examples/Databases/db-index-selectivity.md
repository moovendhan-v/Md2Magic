---
app: md2image
version: 1
title: Why Low-Cardinality Indexes Get Ignored
sizes: linkedin, x
theme: dark
accent: "#d241a3"
background: grid
font: bold
---

# Why Low-Cardinality Indexes Get **Ignored**

@use title
@label Databases

Understand why Postgres skips an index on a boolean column

## Step by step

@use steps
@background plain

1. Use partial: Index only the rare 1% minority value
2. Combine keys: Lead composite index with selective col
3. Trust planner: Compare BUFFERS before forcing scans

## At a glance

@use code

```text
50% true / 50% false -> Seq Scan wins
1% failed / 99% ok  -> Partial index WHERE status='failed'
```

## Quick check

@use checklist
@background plain

- [x] Use partial checked
- [ ] Combine keys checked
- [ ] Trust planner checked

## Keep it **simple**

@use punch

```caption
Indexes shine on selective values; a 50/50 boolean column is usually faster as a sequential scan.

Understand why Postgres skips an index on a boolean column

#indexselectivity #booleanindex #postgres
```
