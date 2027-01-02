---
app: md2image
version: 1
title: Size Postgres Connection Pools Correctly
sizes: carousel, blog
theme: dark
accent: "#2c3cdd"
background: paper
font: mono
---

# Size Postgres Connection Pools **Correctly**

@use title
@label Databases

Avoid setting pool size to 500 across 10 app replicas

## Copy-paste pattern

@use code
@background plain

```text
Total connections = app_replicas × pool_per_replica
Keep well below max_connections (leave headroom for admin/migrations)
```

## Three things to remember

@use cards

- :database: Less is faster: Tiny busy pools beat huge thrashing ones
- :server: Add pooler: Put PgBouncer/RDS Proxy in front of bursts
- :network: Reserve slots: Keep 10-20% free for migrations & ops

## Before you ship

@use checklist
@background plain

- [x] Less is faster checked
- [ ] Add pooler checked
- [ ] Reserve slots checked

## Save this **Databases** note

@use title
@background field

Avoid setting pool size to 500 across 10 app replicas

@button Bookmark for later

```caption
Calculate max pool size from DB CPU cores and max_connections, not guesswork.

Avoid setting pool size to 500 across 10 app replicas

#postgrespoolsizing #maxconnections
```
