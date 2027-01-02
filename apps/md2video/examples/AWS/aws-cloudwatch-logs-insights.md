---
app: md2video
version: 1
title: CloudWatch Logs Insights Queries
format: tall
theme: dark
accent: "#14e14b"
transition: push
voice: af_heart
music: none
---

# CloudWatch Logs Insights Queries

@use title

Find errors and p95 latency in seconds

@say Query structured JSON logs across Lambda and ECS using fast CloudWatch Logs Insights filters.

## Why it matters

@use cards

- :circle-check: Stats command: Compute p95 and p99 by route
- :layers: Time bounds: Narrow windows to lower scan cost
- :gauge: Saved queries: Share incident queries with team

@say Stats command, Compute p95 and p99 by route
@say Time bounds, Narrow windows to lower scan cost
@say Saved queries, Share incident queries with team

## Quick snippet

@use code

```sql
fields @timestamp, requestId, durationMs
| filter level = "error"
| sort @timestamp desc
| limit 25
```

@say Query structured JSON logs across Lambda and ECS using fast CloudWatch Logs Insights filters.

## The takeaway

@use words

Find errors and p95 latency in seconds

@say Keep cloudwatch logs insights queries simple, repeatable, and verified in CI.
