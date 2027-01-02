---
app: md2video
version: 1
title: Pick SQL or NoSQL with Real Criteria
format: square
theme: light
accent: "#369217"
transition: cut
voice: bm_george
music: none
---

# Pick SQL or NoSQL with Real Criteria

@use title

Start with PostgreSQL unless access patterns demand NoSQL

@say Compare relational integrity, query flexibility, and scale patterns before picking a database.

## Practical example

@use code

```text
Need JOINs & ad-hoc queries? -> PostgreSQL
Massive known-key throughput? -> DynamoDB
Sub-ms ephemeral state?      -> Redis
```

@say Start with PostgreSQL unless access patterns demand NoSQL

## Step by step

@use steps

1. Polyglot careful: Baseline current behavior first.
2. Postgres first: Make the smallest safe change.
3. Add specialized DB: Monitor after rollout.

@say Start by checking polyglot careful.
@say Apply postgres first carefully.
@say Finish with add specialized db and watch metrics.

## Remember this

@use cards

- :network: Polyglot careful: Every extra DB adds ops overhead
- :save: Postgres first: JSONB + indexes cover most workloads
- :file-text: Add specialized DB: Only when measured needs require it

@say Polyglot careful, Every extra DB adds ops overhead
@say Postgres first, JSONB + indexes cover most workloads
@say Add specialized DB, Only when measured needs require it
