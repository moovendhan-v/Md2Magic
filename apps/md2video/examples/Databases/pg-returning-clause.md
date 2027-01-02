---
app: md2video
version: 1
title: Cut Round Trips with RETURNING
format: wide
theme: light
accent: "#5114d2"
transition: sheet
voice: bf_emma
music: none
---

# Cut Round Trips with RETURNING

@use title

Return generated IDs and updated rows in one query

@say Append RETURNING to INSERT, UPDATE, or DELETE instead of issuing a follow-up SELECT.

## Key points to watch

@use cards

- :eye: Atomic claim: Only one worker wins the row
- :tag: Fewer round trips: Cuts network latency in half
- :database: Works on DELETE: Audit deleted rows cleanly

@say Atomic claim, Only one worker wins the row
@say Fewer round trips, Cuts network latency in half
@say Works on DELETE, Audit deleted rows cleanly

## Practical example

@use code

```sql
UPDATE jobs SET status = 'running'
WHERE id = $1 AND status = 'pending'
RETURNING id, payload;
```

@say Return generated IDs and updated rows in one query

## Rollout checklist

@use checklist

- [x] Atomic claim verified in staging
- [ ] Fewer round trips verified in staging
- [ ] Works on DELETE verified in staging

@say Confirm atomic claim and fewer round trips before shipping.
