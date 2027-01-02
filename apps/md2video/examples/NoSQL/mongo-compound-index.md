---
app: md2video
version: 1
title: MongoDB ESR Index Rule
format: tall
theme: light
accent: "#931540"
transition: push
voice: bf_emma
music: none
---

# MongoDB ESR Index Rule

@use title

Apply Equality, Sort, Range to MongoDB compound indexes

@say Order fields by equality match, then sort, then range to stop in-memory sorts in MongoDB.

## Why it matters

@use cards

- :network: Equality first: Shrinks candidate set immediately
- :save: Sort second: Satisfies sort without RAM spill
- :file-text: Range last: Scans matching slice cleanly

@say Equality first, Shrinks candidate set immediately
@say Sort second, Satisfies sort without RAM spill
@say Range last, Scans matching slice cleanly

## Quick snippet

@use code

```js
db.orders.createIndex({
  tenantId: 1,
  createdAt: -1,
  total: 1
});
```

@say Order fields by equality match, then sort, then range to stop in-memory sorts in MongoDB.

## The takeaway

@use words

Apply Equality, Sort, Range to MongoDB compound indexes

@say Keep mongodb esr index rule simple, repeatable, and verified in CI.
