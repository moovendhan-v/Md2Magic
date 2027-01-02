---
app: md2image
version: 1
title: Cache Heavy Reports with Materialized Views
sizes: carousel, blog
theme: light
accent: "#8bb329"
background: grid
font: clean
---

# Cache Heavy Reports with Materialized **Views**

@use title
@label Databases

Serve dashboard aggregates fast without recalculating live

## Copy-paste pattern

@use code
@background plain

```sql
REFRESH MATERIALIZED VIEW CONCURRENTLY daily_sales;
```

## Three things to remember

@use cards

- :activity: Unique index req: CONCURRENTLY needs one unique index
- :check: Non-blocking: Readers keep querying old snapshot
- :circle-check: Ideal for BI: Daily/hourly charts skip live heavy joins

## Before you ship

@use checklist
@background plain

- [x] Unique index req checked
- [ ] Non-blocking checked
- [ ] Ideal for BI checked

## Save this **Databases** note

@use title
@background field

Serve dashboard aggregates fast without recalculating live

@button Bookmark for later

```caption
Precompute expensive joins inside materialized views and refresh concurrently on schedule.

Serve dashboard aggregates fast without recalculating live

#materializedview #concurrently #postgres
```
