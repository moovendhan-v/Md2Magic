---
app: md2image
version: 1
title: PostgreSQL Lock Levels Quick Reference
sizes: instagram, linkedin
theme: dark
accent: "#714fd8"
background: gradient
font: mono
---

# PostgreSQL Lock Levels Quick **Reference**

@use title
@label Databases

Know which ALTER TABLE statements block live traffic

## Key takeaways

@use cards
@background plain

- :layers: Always lock_timeout: Fail fast instead of queueing writes
- :gauge: Test on prod copy: Verify lock mode before deploying
- :clock: Expand/contract: Split risky renames into phases

## Quick reference

@use code

```text
Safe online:  ADD COLUMN nullable, CREATE INDEX CONCURRENTLY
Brief lock:   ADD CONSTRAINT ... NOT VALID
Blocking:     ALTER TYPE, VACUUM FULL, ADD COLUMN volatile default
```

## Action checklist

@use checklist
@background plain

- [x] Always lock_timeout checked
- [ ] Test on prod copy checked
- [ ] Expand/contract checked

## Save this **Databases** note

@use title
@background field

Know which ALTER TABLE statements block live traffic

@button Bookmark for later

```caption
Scan lock severity before running production migrations on busy tables.

Know which ALTER TABLE statements block live traffic

#postgreslocklevels #altertable
```
