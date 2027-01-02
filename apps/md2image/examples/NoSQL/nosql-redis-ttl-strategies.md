---
app: md2image
version: 1
title: Four Redis TTL & Expiry Patterns
sizes: carousel, blog
theme: light
accent: "#d07a16"
background: corner
font: narrow
---

# Four Redis TTL & Expiry **Patterns**

@use title
@label NoSQL

Avoid stale data and simultaneous cache expiration cliffs

## Copy-paste pattern

@use code
@background plain

```text
Fixed TTL:   config snapshots (5m)
Sliding TTL: active user sessions (refresh on hit)
Jittered:    hot catalog keys (300s + random 60s)
```

## Three things to remember

@use cards

- :gauge: Never forget TTL: Memory leaks quietly without expiry
- :clock: Match freshness: Shorter TTL for fast-changing prices
- :refresh-cw: Avoid midnight: Never expire all keys at 00:00 UTC

## Before you ship

@use checklist
@background plain

- [x] Never forget TTL checked
- [ ] Match freshness checked
- [ ] Avoid midnight checked

## Save this **NoSQL** note

@use title
@background field

Avoid stale data and simultaneous cache expiration cliffs

@button Bookmark for later

```caption
Pick fixed, sliding, jittered, or infinite-with-bust expiry intentionally per key type.

Avoid stale data and simultaneous cache expiration cliffs

#redisttl #jitter #slidingexpiration
```
