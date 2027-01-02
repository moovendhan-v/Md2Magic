---
app: md2video
version: 1
title: Fetch Only Needed Fields in MongoDB
format: square
theme: light
accent: "#3b10c1"
transition: circle
voice: bm_george
music: none
---

# Fetch Only Needed Fields in MongoDB

@use title

Trim network bandwidth and JSON parsing overhead

@say Always pass a field projection on large documents instead of pulling megabyte nested arrays.

## Practical example

@use code

```js
db.articles.find(
  { published: true },
  { title: 1, slug: 1, _id: 0 }
);
```

@say Trim network bandwidth and JSON parsing overhead

## Step by step

@use steps

1. Less egress: Baseline current behavior first.
2. Covering index: Make the smallest safe change.
3. Safe fields: Monitor after rollout.

@say Start by checking less egress.
@say Apply covering index carefully.
@say Finish with safe fields and watch metrics.

## Remember this

@use cards

- :file-text: Less egress: Smaller payloads across cloud networks
- :activity: Covering index: Skip reading full document from disk
- :check: Safe fields: Never expose passwordHash in queries

@say Less egress, Smaller payloads across cloud networks
@say Covering index, Skip reading full document from disk
@say Safe fields, Never expose passwordHash in queries
