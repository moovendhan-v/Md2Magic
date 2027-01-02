---
app: md2video
version: 1
title: Add NOT NULL Safely on Large Tables
format: wide
theme: light
accent: "#ad2f25"
transition: wipe
voice: bm_george
music: none
---

# Add NOT NULL Safely on Large Tables

@use title

Avoid full table scan locks with NOT VALID CHECK

@say Validate nulls asynchronously using a NOT VALID check constraint before setting NOT NULL.

## Key points to watch

@use cards

- :file-text: Instant metadata: NOT VALID locks briefly
- :activity: No write block: VALIDATE scans without exclusive lock
- :check: Drop after: Remove redundant CHECK once NOT NULL set

@say Instant metadata, NOT VALID locks briefly
@say No write block, VALIDATE scans without exclusive lock
@say Drop after, Remove redundant CHECK once NOT NULL set

## Practical example

@use code

```sql
ALTER TABLE users ADD CONSTRAINT users_email_nn
  CHECK (email IS NOT NULL) NOT VALID;
ALTER TABLE users VALIDATE CONSTRAINT users_email_nn;
```

@say Avoid full table scan locks with NOT VALID CHECK

## Rollout checklist

@use checklist

- [x] Instant metadata verified in staging
- [ ] No write block verified in staging
- [ ] Drop after verified in staging

@say Confirm instant metadata and no write block before shipping.
