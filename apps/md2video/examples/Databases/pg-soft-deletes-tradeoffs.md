---
app: md2video
version: 1
title: Soft Deletes vs Archive Tables
format: wide
theme: dark
accent: "#3ce2b0"
transition: wipe
voice: am_michael
music: none
---

# Soft Deletes vs Archive Tables

@use title

Know the uniqueness and index costs of deleted_at

@say Keep unique constraints working with partial indexes when using soft deletes, or move old rows out.

## Key points to watch

@use cards

- :tag: Unique trap: Plain UNIQUE blocks re-signup after delete
- :database: Query leak: Every SELECT must remember deleted_at IS NULL
- :server: GDPR note: Soft delete does not fulfill erase requests

@say Unique trap, Plain UNIQUE blocks re-signup after delete
@say Query leak, Every SELECT must remember deleted_at IS NULL
@say GDPR note, Soft delete does not fulfill erase requests

## Practical example

@use code

```sql
CREATE UNIQUE INDEX users_active_email_idx
ON users (email) WHERE deleted_at IS NULL;
```

@say Know the uniqueness and index costs of deleted_at

## Rollout checklist

@use checklist

- [x] Unique trap verified in staging
- [ ] Query leak verified in staging
- [ ] GDPR note verified in staging

@say Confirm unique trap and query leak before shipping.
