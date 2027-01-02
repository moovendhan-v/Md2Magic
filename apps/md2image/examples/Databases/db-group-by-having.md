---
app: md2image
version: 1
title: WHERE vs HAVING in SQL Explained
sizes: github, blog
theme: light
accent: "#a3192b"
background: paper
font: narrow
---

# WHERE vs HAVING in SQL **Explained**

@use title
@label Databases

Filter individual rows early before aggregating groups

## Key takeaways

@use cards
@background plain

- :circle-check: Faster plans: WHERE leverages indexes early
- :layers: Aggregate only: HAVING filters SUM/COUNT results
- :gauge: Readable SQL: Clear separation of stages

## Quick reference

@use code

```sql
SELECT customer_id, count(*)
FROM orders
WHERE status = 'paid'          -- before grouping
GROUP BY customer_id
HAVING count(*) >= 5;          -- after grouping
```

## Action checklist

@use checklist
@background plain

- [x] Faster plans checked
- [ ] Aggregate only checked
- [ ] Readable SQL checked

## Save this **Databases** note

@use title
@background field

Filter individual rows early before aggregating groups

@button Bookmark for later

```caption
Put row filters in WHERE so GROUP BY crunches less data; save HAVING for aggregate checks.

Filter individual rows early before aggregating groups

#wherevshaving #groupby #sql
```
