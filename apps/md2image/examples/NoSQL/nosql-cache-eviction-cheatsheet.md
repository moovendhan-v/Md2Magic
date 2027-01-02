---
app: md2image
version: 1
title: Compare LRU, LFU, and FIFO Eviction
sizes: carousel, blog
theme: light
accent: "#93152f"
background: glow
font: clean
---

# Compare LRU, LFU, and FIFO **Eviction**

@use title
@label NoSQL

Pick cache eviction policies matching real traffic patterns

## Copy-paste pattern

@use code
@background plain

```text
LRU:  drops oldest untouched (great general default)
LFU:  drops least accessed (keeps viral items hot)
FIFO: drops oldest inserted (simple, ignores popularity)
```

## Three things to remember

@use cards

- :tag: One-hit scan: LRU can be flushed by batch scans
- :database: LFU shines: Skewed Zipf distributions with hot keys
- :server: Watch memory: Monitor hit ratio after policy change

## Before you ship

@use checklist
@background plain

- [x] One-hit scan checked
- [ ] LFU shines checked
- [ ] Watch memory checked

## Save this **NoSQL** note

@use title
@background field

Pick cache eviction policies matching real traffic patterns

@button Bookmark for later

```caption
Understand when Least Recently Used wins versus Least Frequently Used for sticky hot items.

Pick cache eviction policies matching real traffic patterns

#lruvslfuvsfifo #caching
```
