---
app: md2video
version: 1
title: Fast Bulk Writes in Elasticsearch
format: tall
theme: light
accent: "#258ea2"
transition: zoom
voice: bf_emma
music: none
---

# Fast Bulk Writes in Elasticsearch

@use title

Batch document indexing with the _bulk API

@say Send NDJSON chunks via _bulk instead of firing thousands of single HTTP PUT requests.

## Why it matters

@use cards

- :database: Check errors: Inspect items array for per-doc failures
- :server: Tune chunk size: Aim for 1-5 MB payloads
- :network: Disable refresh: Set refresh_interval during big backfills

@say Check errors, Inspect items array for per-doc failures
@say Tune chunk size, Aim for 1-5 MB payloads
@say Disable refresh, Set refresh_interval during big backfills

## Quick snippet

@use code

```json
{ "index": { "_index": "products", "_id": "1" } }
{ "title": "Desk Lamp", "price": 45 }
```

@say Send NDJSON chunks via _bulk instead of firing thousands of single HTTP PUT requests.

## The takeaway

@use words

Batch document indexing with the _bulk API

@say Keep fast bulk writes in elasticsearch simple, repeatable, and verified in CI.
