---
app: md2image
version: 1
title: Bound Concurrency When Calling APIs in Loops
sizes: carousel, blog
theme: light
accent: "#985c10"
background: glow
font: narrow
---

# Bound Concurrency When Calling APIs in **Loops**

@use title
@label Node

Replace unbounded Promise.all on 5,000 items with p-limit

## Copy-paste pattern

@use code
@background plain

```js
import pLimit from "p-limit";
const limit = pLimit(10);
await Promise.all(ids.map((id) => limit(() => sync(id))));
```

## Three things to remember

@use cards

- :tag: Respect APIs: Stay cleanly inside partner rate limits
- :database: Flat memory: Prevents thousands of open TLS buffers
- :server: Fast still: Much faster than sequential for-await

## Before you ship

@use checklist
@background plain

- [x] Respect APIs checked
- [ ] Flat memory checked
- [ ] Fast still checked

## Save this **Node** note

@use title
@background field

Replace unbounded Promise.all on 5,000 items with p-limit

@button Bookmark for later

```caption
Cap parallel outbound calls so you never trigger 429 bans or exhaust sockets.

Replace unbounded Promise.all on 5,000 items with p-limit

#plimit #boundedconcurrency #nodejs
```
