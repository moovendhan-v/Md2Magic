---
app: md2image
version: 1
title: Production API pagination checklist
sizes: github, blog
theme: dark
accent: "#059668"
background: grid
font: bold
---

# Production **API pagination**<br>checklist

@use title
@label API Design

Six small details that prevent flaky lists and slow DB queries

## Safe pagination defaults

@use checklist

- [x] Cap max limit (e.g. 100) even if client asks for 99999
- [x] Add unique tie-breaker like id to ORDER BY
- [x] Fetch limit + 1 rows instead of running COUNT(*)
- [ ] Return opaque nextCursor and hasMore fields

## Deterministic response shape

@use code

```json response.json
{
  "data": [ ],
  "page": {
    "hasMore": true,
    "nextCursor": "eyJpZCI6ODF9"
  }
}
```

## Watch these three mistakes

@use cards

- :circle-x: Unbounded limit: One client request dumps whole table
- :refresh-cw: Non-unique sort: Ties cause missing or duplicate rows
- :clock: Expensive COUNT(*): Slows large Postgres tables down

## Small endpoints stay **fast**

@use title
@background field

Bound every list endpoint from day one so tables can grow tenfold safely.

@button Save for your API standards

```caption
Never ship an unbounded GET /items endpoint. Cap page sizes, sort deterministically with a unique tie-breaker, skip exact COUNT(*) when hasMore is enough, and return opaque cursors.

#api #restapi #backend #postgresql
```
