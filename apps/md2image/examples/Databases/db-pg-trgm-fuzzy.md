---
app: md2image
version: 1
title: Fuzzy Substring Search with pg_trgm
sizes: instagram, linkedin
theme: dark
accent: "#cf25d0"
background: dots
font: bold
---

# Fuzzy Substring Search with **pg_trgm**

@use title
@label Databases

Enable fast ILIKE '%word%' and typo tolerance in Postgres

## Key takeaways

@use cards
@background plain

- :file-text: Skip extra infra: Handles modest search loads cleanly
- :activity: Typo matching: similarity() ranks near misses
- :check: GIN size check: Monitor index footprint on big text

## Quick reference

@use code

```sql
CREATE EXTENSION pg_trgm;
CREATE INDEX items_name_trgm
ON items USING GIN (name gin_trgm_ops);
```

## Action checklist

@use checklist
@background plain

- [x] Skip extra infra checked
- [ ] Typo matching checked
- [ ] GIN size check checked

## Save this **Databases** note

@use title
@background field

Enable fast ILIKE '%word%' and typo tolerance in Postgres

@button Bookmark for later

```caption
Install PostgreSQL's built-in pg_trgm extension before deploying a separate search cluster.

Enable fast ILIKE '%word%' and typo tolerance in Postgres

#pgtrgm #ilike #postgresfuzzysearch
```
