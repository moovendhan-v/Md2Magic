---
app: md2image
version: 1
title: Redis Standalone vs Sentinel vs Cluster
sizes: carousel, slide
theme: dark
accent: "#e3a11c"
background: corner
font: bold
---

# Redis Standalone vs Sentinel vs **Cluster**

@use title
@label NoSQL

Scale Redis reliability and memory in clear steps

## Copy-paste pattern

@use code
@background plain

```text
Standalone: simple single node (dev / tiny cache)
Sentinel:   primary + replicas + auto failover (HA)
Cluster:    sharded multi-node memory & writes
```

## Three things to remember

@use cards

- :network: Managed option: AWS ElastiCache handles failover
- :save: Hash tags: Group multi-key ops with {userId}
- :file-text: Avoid overkill: One large node handles huge QPS

## Before you ship

@use checklist
@background plain

- [x] Managed option checked
- [ ] Hash tags checked
- [ ] Avoid overkill checked

## Save this **NoSQL** note

@use title
@background field

Scale Redis reliability and memory in clear steps

@button Bookmark for later

```caption
Pick standalone for small caches, Sentinel for HA failover, and Cluster only when RAM exceeds one node.

Scale Redis reliability and memory in clear steps

#redissentinelvscluster #ha
```
