---
app: md2video
version: 1
title: Handle UnprocessedItems in BatchWrite
format: wide
theme: light
accent: "#811acb"
transition: wipe
voice: bm_george
music: none
---

# Handle UnprocessedItems in BatchWrite

@use title

Never silently drop records in DynamoDB batch calls

@say Always loop and retry UnprocessedItems returned by BatchWriteItem with exponential backoff.

## Key points to watch

@use cards

- :eye: 200 OK trap: Partial failures return HTTP 200
- :tag: Backoff loop: Space retries on throughput throttling
- :database: Chunk 25 max: BatchWrite caps at 25 items per call

@say 200 OK trap, Partial failures return HTTP 200
@say Backoff loop, Space retries on throughput throttling
@say Chunk 25 max, BatchWrite caps at 25 items per call

## Practical example

@use code

```ts
let pending = items;
while (pending.length) {
  const res = await ddb.send(new BatchWriteCommand({ RequestItems: pending }));
  pending = res.UnprocessedItems;
}
```

@say Never silently drop records in DynamoDB batch calls

## Rollout checklist

@use checklist

- [x] 200 OK trap verified in staging
- [ ] Backoff loop verified in staging
- [ ] Chunk 25 max verified in staging

@say Confirm 200 ok trap and backoff loop before shipping.
