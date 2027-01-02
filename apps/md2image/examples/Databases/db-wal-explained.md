---
app: md2image
version: 1
title: How Write-Ahead Logging Keeps Data Safe
sizes: square, linkedin
theme: dark
accent: "#c0ce27"
background: dots
font: mono
---

# How Write-Ahead Logging Keeps Data **Safe**

@use title
@label Databases

Understand durability and point-in-time recovery in 4 steps

## Step by step

@use steps
@background plain

1. Fast commits: Sequential log writes beat random disk I/O
2. PITR magic: Restore to exact second before bad DELETE
3. Replicas stream: Standby reads the exact same WAL

## At a glance

@use code

```text
1. Write change to append-only WAL
2. Flush WAL to disk -> COMMIT OK
3. Update dirty heap pages async
4. Replay WAL after crash or for PITR
```

## Quick check

@use checklist
@background plain

- [x] Fast commits checked
- [ ] PITR magic checked
- [ ] Replicas stream checked

## Keep it **simple**

@use punch

```caption
Postgres writes sequential WAL entries before modifying data pages, enabling crash recovery and PITR.

Understand durability and point-in-time recovery in 4 steps

#wal #writeaheadlog #pitr #postgres
```
