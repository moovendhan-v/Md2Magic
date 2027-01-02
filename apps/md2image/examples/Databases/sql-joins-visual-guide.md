---
app: md2image
version: 1
title: SQL JOINs on one cheat sheet
sizes: linkedin, square
theme: dark
accent: "#3b82f6"
background: dots
font: bold
---

# **SQL JOINs**<br>on one cheat sheet

@use title
@label SQL Basics

Which rows survive when tables do not match

## Compare the four joins

@use compare
@background plain

| Join | Left unmatched | Right unmatched |
| --- | --- | --- |
| INNER | Dropped | Dropped |
| LEFT | Kept (NULL right) | Dropped |
| RIGHT | Dropped | Kept (NULL left) |
| FULL OUTER | Kept | Kept |

## Find customers with zero orders

@use code

```sql anti-join.sql
SELECT c.id, c.email
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.id IS NULL;
```

## Avoid join surprises

@use cards

- :circle-x: Duplicate rows: One-to-many joins multiply left-side counts
- :filter: WHERE vs ON: Filtering right table in WHERE turns LEFT into INNER
- :database: Index foreign keys: Keeps joins fast as tables grow

## Quick check before merging

@use checklist
@background plain

- [x] Confirm row count stays expected after JOIN
- [x] Filter optional tables inside ON, not WHERE
- [ ] Index join columns on large tables

## Know what **drops**

@use title
@background field

Pick INNER when matches are required, LEFT when missing related rows still matter.

@button Bookmark for SQL interviews

```caption
The sneakiest SQL bug is putting a right-table filter in the WHERE clause after a LEFT JOIN — it quietly deletes all the unmatched rows you meant to keep. Move it into the ON clause instead.

#sql #postgresql #database #backend
```
