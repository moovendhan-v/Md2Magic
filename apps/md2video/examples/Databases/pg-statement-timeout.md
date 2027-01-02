---
app: md2video
version: 1
title: Set statement_timeout on App Roles
format: square
theme: light
accent: "#109ecb"
transition: cut
voice: bm_george
music: none
---

# Set statement_timeout on App Roles

@use title

Stop one runaway query from saturating your database

@say Apply sane statement and lock timeouts per application role so bad queries fail fast.

## Practical example

@use code

```sql
ALTER ROLE app_user SET statement_timeout = '5s';
ALTER ROLE app_user SET lock_timeout = '2s';
```

@say Stop one runaway query from saturating your database

## Step by step

@use steps

1. Fail fast: Baseline current behavior first.
2. Lock timeout: Make the smallest safe change.
3. Higher for BI: Monitor after rollout.

@say Start by checking fail fast.
@say Apply lock timeout carefully.
@say Finish with higher for bi and watch metrics.

## Remember this

@use cards

- :layers: Fail fast: Protects pool from hung queries
- :gauge: Lock timeout: Stops migrations queueing behind reads
- :clock: Higher for BI: Use dedicated analytics replica role

@say Fail fast, Protects pool from hung queries
@say Lock timeout, Stops migrations queueing behind reads
@say Higher for BI, Use dedicated analytics replica role
