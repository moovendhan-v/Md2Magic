---
app: md2video
version: 1
title: Avoid EAV Tables in Relational SQL
format: square
theme: light
accent: "#a521a6"
transition: circle
voice: bf_emma
music: none
---

# Avoid EAV Tables in Relational SQL

@use title

Use typed columns or JSONB instead of entity-attribute-value

@say Skip fragile key-value EAV schemas that force ugly self-joins and break database types.

## Practical example

@use code

```sql
-- Better than EAV:
CREATE TABLE products (
  id BIGINT PRIMARY KEY,
  name TEXT NOT NULL,
  attrs JSONB NOT NULL DEFAULT '{}'
);
```

@say Use typed columns or JSONB instead of entity-attribute-value

## Step by step

@use steps

1. Type safety: Baseline current behavior first.
2. Flexible tail: Make the smallest safe change.
3. GIN index: Monitor after rollout.

@say Start by checking type safety.
@say Apply flexible tail carefully.
@say Finish with gin index and watch metrics.

## Remember this

@use cards

- :database: Type safety: Keep core query fields as real columns
- :server: Flexible tail: Put optional attributes in JSONB
- :network: GIN index: Query dynamic attrs cleanly when needed

@say Type safety, Keep core query fields as real columns
@say Flexible tail, Put optional attributes in JSONB
@say GIN index, Query dynamic attrs cleanly when needed
