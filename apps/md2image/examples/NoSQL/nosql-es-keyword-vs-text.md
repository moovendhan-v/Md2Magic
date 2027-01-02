---
app: md2image
version: 1
title: Elasticsearch text vs keyword Fields
sizes: linkedin, x
theme: light
accent: "#89a423"
background: dots
font: narrow
---

# Elasticsearch text vs keyword **Fields**

@use title
@label NoSQL

Stop broken aggregations and exact-match filters on text fields

## Step by step

@use steps
@background plain

1. Multi-field: Map title as text plus title.keyword
2. Exact IDs: Always map UUIDs and codes as keyword
3. No surprise: Stop 'us-east-1' splitting into 3 tokens

## At a glance

@use code

```text
text:     tokenized & lowercased (full-text match)
keyword:  exact literal value (term, sort, aggs)
```

## Quick check

@use checklist
@background plain

- [x] Multi-field checked
- [ ] Exact IDs checked
- [ ] No surprise checked

## Keep it **simple**

@use punch

```caption
Use text for full-text search analysis and keyword for exact statuses, IDs, and facets.

Stop broken aggregations and exact-match filters on text fields

#elasticsearchtextvskeyword #mapping
```
