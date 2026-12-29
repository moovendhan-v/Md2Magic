---
app: md2image
version: 1
title: Speed up an orders query
sizes: infographic, carousel
theme: light
accent: "#1756b5"
background: plain
font: clean
brand: PostgreSQL field notes
---

# Why is **order history** slow?

@use title
@label Query tuning

A customer opens the latest 20 orders. The database sorts thousands.

## Capture a baseline

@use code

Run on a representative test database.

```sql orders.sql
EXPLAIN (ANALYZE, BUFFERS)
SELECT id, created_at
FROM orders
WHERE customer_id = 42
ORDER BY created_at DESC, id DESC
LIMIT 20;
```

## Find the extra work

@use points

- Look for a sequential scan.
- Count rows removed by the customer filter.
- Check for a separate sort before Limit.
- Record buffer reads and execution time.

## Match the access pattern

@use code
@background grid

```sql index.sql
CREATE INDEX orders_by_customer
ON orders (
  customer_id,
  created_at DESC,
  id DESC
);
```

## Why this order?

@use cards

- :user: First key: Locate one customer’s orders.
- :calendar: Second key: Read newest orders first.
- :hash: Final key: Break ties when timestamps match.

## Run the same query again

@use checklist

- [ ] Compare the ordered IDs on unchanged data.
- [ ] Check whether the sort disappeared.
- [ ] Compare buffers and repeated timings.
- [ ] Try customers with few and many orders.

## Is the index **worth it**?

@use title

Measure disk space and insert time before choosing a production rollout.

@button Save both query plans

```caption
A composite index can let PostgreSQL stop after the first 20 matching orders. Test with the same data and comparable cache conditions. A small table may still be faster to scan.
```
