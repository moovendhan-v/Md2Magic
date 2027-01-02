---
app: md2image
version: 1
title: Monitor Read Replica Lag Before Users Feel It
sizes: story, instagram
theme: light
accent: "#ad4025"
background: gradient
font: narrow
---

# Monitor Read Replica Lag Before Users Feel **It**

@use title
@label Databases

Track replay lag in seconds and fall back cleanly

## Step by step

@use steps
@background plain

1. Check idle trap: Handle quiet write periods carefully
2. Route fresh: Send user's immediate reads to primary
3. Throttle backfill: Chunk big UPDATEs to keep lag flat

## At a glance

@use code

```sql
SELECT extract(epoch FROM (now() - pg_last_xact_replay_timestamp())) AS lag_s;
```

## Quick check

@use checklist
@background plain

- [x] Check idle trap checked
- [ ] Route fresh checked
- [ ] Throttle backfill checked

## Keep it **simple**

@use punch

```caption
Alert when async replication trails behind SLA so read-after-write flows never show ghosts.

Track replay lag in seconds and fall back cleanly

#replicalag #pglastxactreplaytimestamp
```
