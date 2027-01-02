---
app: md2image
version: 1
title: When to Use JSONB vs Real SQL Columns
sizes: linkedin, x
theme: light
accent: "#21a11b"
background: paper
font: clean
---

# When to Use JSONB vs Real SQL **Columns**

@use title
@label Databases

Keep queried core fields typed; put flexible extras in JSONB

## Step by step

@use steps
@background plain

1. Typed invariants: NOT NULL and FK only cover columns
2. Smaller reads: Avoid deserializing giant JSON blobs
3. Best of both: Postgres shines combining both cleanly

## At a glance

@use code

```text
Real columns: id, tenant_id, status, amount, created_at
JSONB extras: provider metadata, optional UI prefs
```

## Quick check

@use checklist
@background plain

- [x] Typed invariants checked
- [ ] Smaller reads checked
- [ ] Best of both checked

## Keep it **simple**

@use punch

```caption
Stop stuffing whole relational schemas inside one JSONB blob when joins and constraints matter.

Keep queried core fields typed; put flexible extras in JSONB

#jsonbvscolumns #postgresqlmodeling
```
