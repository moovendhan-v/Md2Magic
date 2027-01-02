---
app: md2video
version: 1
title: Partition Huge Event Tables by Month
format: square
theme: dark
accent: "#5f4fd8"
transition: slide
voice: af_heart
music: none
---

# Partition Huge Event Tables by Month

@use title

Drop expired logs instantly instead of massive DELETEs

@say Use declarative range partitioning on created_at so old partitions detach in milliseconds.

## Practical example

@use code

```sql
CREATE TABLE events (id BIGINT, created_at TIMESTAMPTZ)
PARTITION BY RANGE (created_at);
```

@say Drop expired logs instantly instead of massive DELETEs

## Step by step

@use steps

1. Instant purge: Baseline current behavior first.
2. Partition pruning: Make the smallest safe change.
3. Automate ahead: Monitor after rollout.

@say Start by checking instant purge.
@say Apply partition pruning carefully.
@say Finish with automate ahead and watch metrics.

## Remember this

@use cards

- :refresh-cw: Instant purge: DROP TABLE beats DELETE million rows
- :eye: Partition pruning: Queries skip irrelevant months
- :tag: Automate ahead: Pre-create next month's partition

@say Instant purge, DROP TABLE beats DELETE million rows
@say Partition pruning, Queries skip irrelevant months
@say Automate ahead, Pre-create next month's partition
