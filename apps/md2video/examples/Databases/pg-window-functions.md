---
app: md2video
version: 1
title: Rank Rows with Window Functions
format: square
theme: light
accent: "#559712"
transition: slide
voice: bf_emma
music: none
---

# Rank Rows with Window Functions

@use title

Compute running totals and top-N per group cleanly

@say Replace correlated subqueries with ROW_NUMBER and PARTITION BY for readable analytics SQL.

## Practical example

@use code

```sql
SELECT user_id, total,
  ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at DESC) AS rn
FROM orders;
```

@say Compute running totals and top-N per group cleanly

## Step by step

@use steps

1. Keeps every row: Baseline current behavior first.
2. Top-1 per user: Make the smallest safe change.
3. Running sums: Monitor after rollout.

@say Start by checking keeps every row.
@say Apply top-1 per user carefully.
@say Finish with running sums and watch metrics.

## Remember this

@use cards

- :network: Keeps every row: Unlike GROUP BY collapse
- :save: Top-1 per user: Filter rn = 1 in outer query
- :file-text: Running sums: Use SUM() OVER (ORDER BY day)

@say Keeps every row, Unlike GROUP BY collapse
@say Top-1 per user, Filter rn = 1 in outer query
@say Running sums, Use SUM() OVER (ORDER BY day)
