---
app: md2video
version: 1
title: Run Apps with Least-Privilege DB Roles
format: wide
theme: light
accent: "#271d8b"
transition: dip
voice: bm_george
music: none
---

# Run Apps with Least-Privilege DB Roles

@use title

Separate migration DDL users from runtime app users

@say Stop web apps from connecting as postgres superuser so SQL flaws cannot drop tables.

## Key points to watch

@use cards

- :network: No DROP TABLE: Runtime user cannot alter schema
- :save: Separate CI user: Only migrations hold DDL rights
- :file-text: Audit grants: Review permissions periodically

@say No DROP TABLE, Runtime user cannot alter schema
@say Separate CI user, Only migrations hold DDL rights
@say Audit grants, Review permissions periodically

## Practical example

@use code

```sql
CREATE ROLE app_rw LOGIN PASSWORD '...';
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO app_rw;
```

@say Separate migration DDL users from runtime app users

## Rollout checklist

@use checklist

- [x] No DROP TABLE verified in staging
- [ ] Separate CI user verified in staging
- [ ] Audit grants verified in staging

@say Confirm no drop table and separate ci user before shipping.
