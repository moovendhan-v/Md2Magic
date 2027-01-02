---
app: md2image
version: 1
title: Scale your database in the right order
sizes: carousel
theme: light
accent: "#166534"
background: plain
font: clean
---

# Scale your database<br>in the **right order**

@use title
@label System Design

Do not shard a database that only needed one index

## Pick the right scaling step

@use compare
@background dots

| Step | Helps with | Complexity |
| --- | --- | --- |
| Indexes & cache | Slow reads | Low |
| Read replicas | Heavy read QPS | Low |
| Partitioning | Huge single table | Medium |
| Sharding | Extreme write load | High |

## Escalate in order

@use steps

1. Tune queries, add indexes, and cache hot reads.
2. Add read replicas for analytics and read-heavy routes.
3. Partition huge logs or time-series tables by month.
4. Shard across nodes only when one primary maxes out writes.

## Why teams wait to shard

@use cards

- :circle-x: Cross-shard joins: Queries become slow and complex
- :refresh-cw: Resharding pain: Moving hot tenants carefully in prod
- :database: Modern primaries: Vertical hardware scales surprisingly far

## Readiness check

@use checklist
@background plain

- [x] Slow queries fixed with EXPLAIN ANALYZE
- [x] Connection pooler in front of Postgres
- [ ] Replica lag monitored for read-after-write flows

## Sharding is the **last lever**

@use title
@background field

Earn complexity only when simpler scaling stops working under real measured load.

@button Save for system design prep

```caption
Teams often jump straight to sharding when a composite index, Redis cache, and one read replica would solve the bottleneck for years. Scale in order and keep operational complexity low.

#systemdesign #database #postgresql #architecture
```
