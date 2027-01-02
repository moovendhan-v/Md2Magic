---
app: md2image
version: 1
title: Write Parallel Tests for Money & Inventory
sizes: carousel, slide
theme: light
accent: "#868e1a"
background: glow
font: narrow
---

# Write Parallel Tests for Money & **Inventory**

@use title
@label Testing

Fire two simultaneous requests to prove locks really work

## Copy-paste pattern

@use code
@background plain

```ts
const results = await Promise.all([buy(item), buy(item)]);
// With stock=1, assert exactly ONE succeeded!
```

## Three things to remember

@use cards

- :tag: Real proof: Validates FOR UPDATE or unique constraints
- :database: Run in CI: Catches race bugs before customers hit them
- :server: Low flakiness: Test deterministically on real DB

## Before you ship

@use checklist
@background plain

- [x] Real proof checked
- [ ] Run in CI checked
- [ ] Low flakiness checked

## Save this **Testing** note

@use title
@background field

Fire two simultaneous requests to prove locks really work

@button Bookmark for later

```caption
Single-threaded unit tests never catch lost updates — test concurrent writes against real Postgres.

Fire two simultaneous requests to prove locks really work

#concurrencytest #racecondition #sql
```
