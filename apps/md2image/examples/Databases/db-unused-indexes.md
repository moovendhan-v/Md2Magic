---
app: md2image
version: 1
title: Find & Drop Unused Indexes Safely
sizes: story, instagram
theme: dark
accent: "#478ceb"
background: glow
font: mono
---

# Find & Drop Unused Indexes **Safely**

@use title
@label Databases

Speed up every INSERT by pruning dead database indexes

## Step by step

@use steps
@background plain

1. Check replicas too: Index might only serve read replicas
2. Keep constraints: Never drop primary or unique keys
3. Drop cleanly: Use DROP INDEX CONCURRENTLY

## At a glance

@use code

```sql
SELECT indexrelname, idx_scan, pg_size_pretty(pg_relation_size(indexrelid))
FROM pg_stat_user_indexes WHERE idx_scan = 0;
```

## Quick check

@use checklist
@background plain

- [x] Check replicas too checked
- [ ] Keep constraints checked
- [ ] Drop cleanly checked

## Keep it **simple**

@use punch

```caption
Query pg_stat_user_indexes to spot indexes burning disk and write IOPS with zero reads.

Speed up every INSERT by pruning dead database indexes

#unusedindex #pgstatuserindexes #postgres
```
