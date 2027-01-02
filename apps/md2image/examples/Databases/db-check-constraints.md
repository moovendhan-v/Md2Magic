---
app: md2image
version: 1
title: Enforce Business Invariants with CHECK
sizes: carousel
theme: light
accent: "#3323af"
background: gradient
font: clean
---

# Enforce Business Invariants with **CHECK**

@use title
@label Databases

Keep impossible negative prices and bad dates out of SQL

## Key takeaways

@use cards
@background plain

- :server: Applies everywhere: Guards app, scripts, and admin edits
- :network: Tiny cost: Checked in memory on write
- :save: Clear names: Name constraints for readable errors

## Quick reference

@use code

```sql
CHECK (discount_cents <= subtotal_cents AND total_cents >= 0)
```

## Action checklist

@use checklist
@background plain

- [x] Applies everywhere checked
- [ ] Tiny cost checked
- [ ] Clear names checked

## Save this **Databases** note

@use title
@background field

Keep impossible negative prices and bad dates out of SQL

@button Bookmark for later

```caption
Add lightweight CHECK constraints directly in PostgreSQL so bugs never save corrupt rows.

Keep impossible negative prices and bad dates out of SQL

#checkconstraint #sqldataintegrity
```
