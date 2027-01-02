---
app: md2video
version: 1
title: Use MongoDB Transactions Only When Needed
format: tall
theme: light
accent: "#7dc615"
transition: fade
voice: bm_george
music: none
---

# Use MongoDB Transactions Only When Needed

@use title

Model aggregates together before reaching for multi-doc TXNs

@say Prefer single-document atomic updates in MongoDB and use transactions only for multi-doc invariants.

## Why it matters

@use cards

- :layers: Single-doc atomic: Built in and faster
- :gauge: Keep short: Avoid network calls inside transaction
- :clock: Replica set: Required for multi-doc transactions

@say Single-doc atomic, Built in and faster
@say Keep short, Avoid network calls inside transaction
@say Replica set, Required for multi-doc transactions

## Quick snippet

@use code

```ts
await session.withTransaction(async () => {
  await accounts.updateOne({ _id: a }, { $inc: { bal: -10 } }, { session });
  await accounts.updateOne({ _id: b }, { $inc: { bal: 10 } }, { session });
});
```

@say Prefer single-document atomic updates in MongoDB and use transactions only for multi-doc invariants.

## The takeaway

@use words

Model aggregates together before reaching for multi-doc TXNs

@say Keep use mongodb transactions only when needed simple, repeatable, and verified in CI.
