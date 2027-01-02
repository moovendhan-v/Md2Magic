---
app: md2image
version: 1
title: Deep Pagination in Elasticsearch with search_after
sizes: instagram, linkedin
theme: dark
accent: "#2a8aea"
background: grid
font: bold
---

# Deep Pagination in Elasticsearch with **search_after**

@use title
@label NoSQL

Avoid the 10,000 result window wall cleanly

## Key takeaways

@use cards
@background plain

- :eye: Flat cost: Avoids heap blowups on deep pages
- :tag: Point in Time: Pair PIT for consistent snapshots
- :database: UX note: Never let bots paginate page 900 blindly

## Quick reference

@use code

```json
{
  "size": 20,
  "sort": [{ "createdAt": "desc" }, { "id": "asc" }],
  "search_after": ["2026-11-01T10:00:00Z", "doc_88"]
}
```

## Action checklist

@use checklist
@background plain

- [x] Flat cost checked
- [ ] Point in Time checked
- [ ] UX note checked

## Save this **NoSQL** note

@use title
@background field

Avoid the 10,000 result window wall cleanly

@button Bookmark for later

```caption
Replace huge from/size offsets with cursor-like search_after plus a tie-breaker ID.

Avoid the 10,000 result window wall cleanly

#elasticsearchsearchafter #deeppagination
```
