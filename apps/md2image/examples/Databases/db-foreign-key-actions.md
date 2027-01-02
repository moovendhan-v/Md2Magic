---
app: md2image
version: 1
title: ON DELETE CASCADE vs RESTRICT vs SET NULL
sizes: carousel, slide
theme: light
accent: "#98104f"
background: glow
font: narrow
---

# ON DELETE CASCADE vs RESTRICT vs SET **NULL**

@use title
@label Databases

Prevent wiping customer history with one accidental delete

## Copy-paste pattern

@use code
@background plain

```text
RESTRICT: blocking delete protects invoices & orders
CASCADE:  safe for session tokens & join rows
SET NULL: keep audit record when user removed
```

## Three things to remember

@use cards

- :tag: Careful CASCADE: One bad delete wipes deep trees
- :database: Explicit beats implicit: Document every FK rule
- :server: Index FKs: Avoid full child table scans on delete

## Before you ship

@use checklist
@background plain

- [x] Careful CASCADE checked
- [ ] Explicit beats implicit checked
- [ ] Index FKs checked

## Save this **Databases** note

@use title
@background field

Prevent wiping customer history with one accidental delete

@button Bookmark for later

```caption
Choose explicit foreign key delete rules based on whether child rows own independent value.

Prevent wiping customer history with one accidental delete

#ondeletecascade #restrict #setnull #sql
```
