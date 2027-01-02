---
app: md2image
version: 1
title: Redis RDB vs AOF Persistence Modes
sizes: story, instagram
theme: dark
accent: "#3ce2c6"
background: plain
font: bold
---

# Redis RDB vs AOF Persistence **Modes**

@use title
@label NoSQL

Pick snapshotting vs append-only logs for your workload

## Step by step

@use steps
@background dots

1. Separate roles: Never trust cache Redis as sole DB
2. Combine both: AOF + RDB gives fast boot + durability
3. Watch forks: RDB background save spikes memory briefly

## At a glance

@use code

```text
Cache only:  disable persistence (fastest)
RDB:         periodic point-in-time snapshot
AOF:         logs every write (higher durability)
```

## Quick check

@use checklist
@background dots

- [x] Separate roles checked
- [ ] Combine both checked
- [ ] Watch forks checked

## Keep it **simple**

@use punch

```caption
Use no persistence for pure caches, RDB for periodic backups, and AOF for durable state.

Pick snapshotting vs append-only logs for your workload

#redisrdbvsaof #persistence
```
