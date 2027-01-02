---
app: md2image
version: 1
title: Wide-Column Modeling Rules (Cassandra/Scylla)
sizes: square, linkedin
theme: light
accent: "#1a9993"
background: plain
font: clean
---

# Wide-Column Modeling Rules **(Cassandra/Scylla)**

@use title
@label NoSQL

Design tables around exact queries with zero JOINs

## Step by step

@use steps
@background dots

1. Bound partitions: Bucket timestamps to avoid giants
2. Query-driven: One table per major read pattern
3. Strong fit: Massive append-heavy time-series logs

## At a glance

@use code

```text
PRIMARY KEY ((tenant_id, bucket_month), created_at DESC)
```

## Quick check

@use checklist
@background dots

- [x] Bound partitions checked
- [ ] Query-driven checked
- [ ] Strong fit checked

## Keep it **simple**

@use punch

```caption
Understand partition key, clustering key, and denormalized query tables in wide-column stores.

Design tables around exact queries with zero JOINs

#cassandramodeling #scylladb #partitionkey
```
