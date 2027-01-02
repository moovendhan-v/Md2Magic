---
app: md2image
version: 1
title: Pick Safe MongoDB Write Concerns
sizes: instagram, linkedin
theme: light
accent: "#9a8a18"
background: plain
font: narrow
---

# Pick Safe MongoDB Write **Concerns**

@use title
@label NoSQL

Ensure critical writes survive primary failover events

## Key takeaways

@use cards
@background dots

- :save: Durability first: Prevents lost committed writes on crash
- :file-text: Higher latency: Slightly slower than w:1 for safety
- :activity: Match read: Pair with readConcern majority for invariants

## Quick reference

@use code

```js
db.orders.insertOne(doc, { writeConcern: { w: "majority" } })
```

## Action checklist

@use checklist
@background dots

- [x] Durability first checked
- [ ] Higher latency checked
- [ ] Match read checked

## Save this **NoSQL** note

@use title
@background field

Ensure critical writes survive primary failover events

@button Bookmark for later

```caption
Use w: 'majority' for orders and payments instead of unacknowledged fire-and-forget writes.

Ensure critical writes survive primary failover events

#mongodbwriteconcern #majority #durability
```
