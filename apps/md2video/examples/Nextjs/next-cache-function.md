---
app: md2video
version: 1
title: Deduplicate Server Reads with React cache
format: wide
theme: dark
accent: "#e8852c"
transition: wipe
voice: af_heart
music: none
---

# Deduplicate Server Reads with React cache

@use title

Avoid querying the same user row three times per request

@say Wrap data getters in React cache() so layout, page, and metadata share one single DB query.

## Key points to watch

@use cards

- :server: Per-request only: Never leaks data across users
- :network: Clean code: Call getPost freely in layout + page
- :save: Faster TTFB: Cuts duplicate DB round trips

@say Per-request only, Never leaks data across users
@say Clean code, Call getPost freely in layout + page
@say Faster TTFB, Cuts duplicate DB round trips

## Practical example

@use code

```ts
import { cache } from "react";
export const getPost = cache(async (slug: string) => db.post.findUnique({ where: { slug } }));
```

@say Avoid querying the same user row three times per request

## Rollout checklist

@use checklist

- [x] Per-request only verified in staging
- [ ] Clean code verified in staging
- [ ] Faster TTFB verified in staging

@say Confirm per-request only and clean code before shipping.
