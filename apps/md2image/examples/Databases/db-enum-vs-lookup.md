---
app: md2image
version: 1
title: SQL ENUM vs TEXT + CHECK Constraint
sizes: linkedin, carousel
theme: dark
accent: "#eb6d14"
background: corner
font: mono
---

# SQL ENUM vs TEXT + CHECK **Constraint**

@use title
@label Databases

Avoid painful migrations when adding or renaming statuses

## Copy-paste pattern

@use code
@background plain

```sql
status TEXT NOT NULL
  CHECK (status IN ('draft', 'open', 'paid', 'void'))
```

## Three things to remember

@use cards

- :network: Easy edits: Drop/add CHECK constraint cleanly
- :save: Fast join-free: Still tiny inline column storage
- :file-text: Lookup table: Use when values carry extra metadata

## Before you ship

@use checklist
@background plain

- [x] Easy edits checked
- [ ] Fast join-free checked
- [ ] Lookup table checked

## Save this **Databases** note

@use title
@background field

Avoid painful migrations when adding or renaming statuses

@button Bookmark for later

```caption
Prefer TEXT with CHECK (or a lookup table) when status values evolve frequently.

Avoid painful migrations when adding or renaming statuses

#sqlenumvscheck #schemaevolution
```
