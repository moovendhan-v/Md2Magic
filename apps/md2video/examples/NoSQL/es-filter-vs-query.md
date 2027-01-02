---
app: md2video
version: 1
title: Use filter Context in Elasticsearch
format: wide
theme: dark
accent: "#e82c92"
transition: sheet
voice: af_heart
music: none
---

# Use filter Context in Elasticsearch

@use title

Cache exact yes/no matches and skip scoring overhead

@say Move status, tenantId, and date filters into bool.filter so Elasticsearch caches bitsets automatically.

## Key points to watch

@use cards

- :server: Faster queries: Skips TF-IDF/BM25 relevance math
- :network: Auto-cached: Repeated exact filters stay hot
- :save: Keep must for text: Reserve scoring for search terms

@say Faster queries, Skips TF-IDF/BM25 relevance math
@say Auto-cached, Repeated exact filters stay hot
@say Keep must for text, Reserve scoring for search terms

## Practical example

@use code

```json
{ "query": { "bool": {
  "must": [{ "match": { "title": "aws" } }],
  "filter": [{ "term": { "published": true } }]
}}}
```

@say Cache exact yes/no matches and skip scoring overhead

## Rollout checklist

@use checklist

- [x] Faster queries verified in staging
- [ ] Auto-cached verified in staging
- [ ] Keep must for text verified in staging

@say Confirm faster queries and auto-cached before shipping.
