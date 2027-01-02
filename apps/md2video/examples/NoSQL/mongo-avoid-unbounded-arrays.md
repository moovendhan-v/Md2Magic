---
app: md2video
version: 1
title: Avoid Unbounded Arrays in MongoDB
format: wide
theme: light
accent: "#1a9983"
transition: sheet
voice: bf_emma
music: none
---

# Avoid Unbounded Arrays in MongoDB

@use title

Keep documents small by moving growing lists to child docs

@say Do not push endless logs or comments inside one MongoDB document; cap or bucket them instead.

## Key points to watch

@use cards

- :check: 16MB ceiling: Unbounded arrays eventually fail writes
- :circle-check: Rewrite cost: Growing docs churn disk and RAM
- :layers: Bucket pattern: Group time-series chunks cleanly

@say 16MB ceiling, Unbounded arrays eventually fail writes
@say Rewrite cost, Growing docs churn disk and RAM
@say Bucket pattern, Group time-series chunks cleanly

## Practical example

@use code

```js
// Instead of 50,000 comments inside Post:
db.comments.insertOne({ postId, body, createdAt });
```

@say Keep documents small by moving growing lists to child docs

## Rollout checklist

@use checklist

- [x] 16MB ceiling verified in staging
- [ ] Rewrite cost verified in staging
- [ ] Bucket pattern verified in staging

@say Confirm 16mb ceiling and rewrite cost before shipping.
