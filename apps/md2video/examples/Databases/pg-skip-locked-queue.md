---
app: md2video
version: 1
title: Build Safe SQL Queues with SKIP LOCKED
format: square
theme: dark
accent: "#e4a23a"
transition: cut
voice: af_heart
music: none
---

# Build Safe SQL Queues with SKIP LOCKED

@use title

Let multiple workers claim rows without blocking

@say Use FOR UPDATE SKIP LOCKED when polling a small Postgres jobs table concurrently.

## Practical example

@use code

```sql
SELECT id FROM jobs WHERE status = 'queued'
ORDER BY created_at LIMIT 5
FOR UPDATE SKIP LOCKED;
```

@say Let multiple workers claim rows without blocking

## Step by step

@use steps

1. Zero contention: Baseline current behavior first.
2. Pair partial index: Make the smallest safe change.
3. Best for low-QPS: Monitor after rollout.

@say Start by checking zero contention.
@say Apply pair partial index carefully.
@say Finish with best for low-qps and watch metrics.

## Remember this

@use cards

- :tag: Zero contention: Workers jump past locked rows
- :database: Pair partial index: Keep queue polls sub-millisecond
- :server: Best for low-QPS: Use SQS/Kafka for massive throughput

@say Zero contention, Workers jump past locked rows
@say Pair partial index, Keep queue polls sub-millisecond
@say Best for low-QPS, Use SQS/Kafka for massive throughput
