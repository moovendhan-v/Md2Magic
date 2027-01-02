---
app: md2video
version: 1
title: Zero-Downtime Elasticsearch Reindexing
format: square
theme: dark
accent: "#ddc940"
transition: circle
voice: am_michael
music: none
---

# Zero-Downtime Elasticsearch Reindexing

@use title

Swap search index mappings cleanly using aliases

@say Write new mappings to a timestamped index, backfill data, and flip the read alias atomically.

## Practical example

@use terminal

```console
POST /_aliases
{ "actions": [{ "remove": { "index": "v1", "alias": "search" } },
  { "add": { "index": "v2", "alias": "search" } }] }
```

@say Swap search index mappings cleanly using aliases

## Step by step

@use steps

1. No app redeploy: Baseline current behavior first.
2. Easy rollback: Make the smallest safe change.
3. Test first: Monitor after rollout.

@say Start by checking no app redeploy.
@say Apply easy rollback carefully.
@say Finish with test first and watch metrics.

## Remember this

@use cards

- :tag: No app redeploy: Clients always query the alias
- :database: Easy rollback: Flip alias back if relevance drops
- :server: Test first: Compare search quality on v2 before switch

@say No app redeploy, Clients always query the alias
@say Easy rollback, Flip alias back if relevance drops
@say Test first, Compare search quality on v2 before switch
