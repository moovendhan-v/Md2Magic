---
app: md2image
version: 1
title: Speed Up LIKE 'prefix%' Searches
sizes: linkedin, x
theme: light
accent: "#159e75"
background: plain
font: narrow
---

# Speed Up LIKE 'prefix%' **Searches**

@use title
@label Databases

Stop full table scans on case-insensitive autocomplete

## Step by step

@use steps
@background dots

1. Leading % breaks B-tree: Use pg_trgm GIN for %term%
2. Match expression: Query must call LOWER(email)
3. Dedicated search: Move complex ranking to Meili/ES

## At a glance

@use code

```sql
CREATE INDEX users_email_lower_idx
ON users (LOWER(email) text_pattern_ops);
```

## Quick check

@use checklist
@background dots

- [x] Leading % breaks B-tree checked
- [ ] Match expression checked
- [ ] Dedicated search checked

## Keep it **simple**

@use punch

```caption
Use text_pattern_ops, LOWER() functional indexes, or pg_trgm for substring %search% queries.

Stop full table scans on case-insensitive autocomplete

#likeindex #pgtrgm #textpatternops
```
