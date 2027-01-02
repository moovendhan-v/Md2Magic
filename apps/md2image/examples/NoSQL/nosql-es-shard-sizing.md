---
app: md2image
version: 1
title: Avoid Elasticsearch Oversharding
sizes: linkedin, carousel
theme: dark
accent: "#d23ee0"
background: plain
font: mono
---

# Avoid Elasticsearch **Oversharding**

@use title
@label NoSQL

Keep shard counts sane so cluster memory stays healthy

## Copy-paste pattern

@use code
@background dots

```text
Too many tiny shards -> huge heap metadata overhead
Balanced shards      -> fast searches & clean recovery
```

## Three things to remember

@use cards

- :clock: Rollover ILM: Rotate indices by size (e.g. 20-50GB)
- :refresh-cw: Right-size: Start with 1 primary shard for small apps
- :eye: Watch cluster: Keep node RAM balanced cleanly

## Before you ship

@use checklist
@background dots

- [x] Rollover ILM checked
- [ ] Right-size checked
- [ ] Watch cluster checked

## Save this **NoSQL** note

@use title
@background field

Keep shard counts sane so cluster memory stays healthy

@button Bookmark for later

```caption
Do not create 50 tiny shards per day — target sensible multi-GB shards sized to real data.

Keep shard counts sane so cluster memory stays healthy

#elasticsearchshardsizing #ilm
```
