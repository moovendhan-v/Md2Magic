---
app: md2video
version: 1
title: Speed up a slow query
format: wide
theme: dark
accent: "#2675bc"
transition: fade
voice: bm_george
music: none
---

# Speed up a slow query

@use title

The latest twenty orders in PostgreSQL

@say The orders page returns twenty rows. Why does the database read half the shop to find them?

## Capture the baseline

@use code

```sql latest-orders.sql
EXPLAIN (ANALYZE, BUFFERS)
SELECT id, created_at
FROM orders
WHERE customer_id = 42
ORDER BY created_at DESC, id DESC
LIMIT 20;
```

@say Run this read on a representative staging database. Explain Analyze actually executes the query.
@say Save the plan and the timing. The order ID breaks ties when two orders have the same timestamp.

## An example plan

@use layers

- Limit: Return the first 20
- Sort: Newest orders first
- Sequential scan: Filter rows by customer

@say In this plan, the database scans the table to find one customer's orders.
@say Then it sorts the matches by time and ID.
@say Only after that does the limit give us our twenty rows.

## Put the filter first

@use code

```sql orders-index.sql
CREATE INDEX orders_by_customer_recent
ON orders (customer_id, created_at DESC, id DESC);

ANALYZE orders;
```

@say In staging, try an index that groups orders by customer.
@say Within each group, the entries already follow the order we need. Refresh the statistics.

## Repeat the same query

@use compare

| Check | Baseline | Target |
| --- | --- | --- |
| Access | Table scan | Index scan |
| Sort | Separate | In index |
| Reads | Whole table | Small range |

@say Run the same plan again. Look for an index scan, possibly an index only scan.
@say Check whether the separate sort has gone away.
@say Compare buffer counts and elapsed time across several runs.

## Before deploying

@use checklist

- [ ] Same ordered IDs and timestamps
- [ ] Faster for typical and busy customers
- [ ] Acceptable cost on writes

@say Compare the actual rows against the original query on unchanged data.
@say Try customers with a handful of orders and customers with thousands.
@say Measure insert time too. Every new order now updates another index.
