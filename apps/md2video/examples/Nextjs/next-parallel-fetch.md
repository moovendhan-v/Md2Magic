---
app: md2video
version: 1
title: Stop Server Waterfalls with Promise.all
format: wide
theme: light
accent: "#1a2d99"
transition: wipe
voice: bf_emma
music: none
---

# Stop Server Waterfalls with Promise.all

@use title

Fetch independent queries simultaneously in Server Components

@say Kick off user, posts, and stats queries together instead of awaiting them one after another.

## Key points to watch

@use cards

- :check: Cuts TTFB: Total wait equals slowest query, not sum
- :circle-check: Wrap Suspense: Stream slow secondary panel separately
- :layers: Cache shared: Wrap repeated reads in React cache()

@say Cuts TTFB, Total wait equals slowest query, not sum
@say Wrap Suspense, Stream slow secondary panel separately
@say Cache shared, Wrap repeated reads in React cache()

## Practical example

@use diff

```diff
-const user = await getUser();
-const posts = await getPosts();
+const [user, posts] = await Promise.all([getUser(), getPosts()]);
```

@say Fetch independent queries simultaneously in Server Components

## Rollout checklist

@use checklist

- [x] Cuts TTFB verified in staging
- [ ] Wrap Suspense verified in staging
- [ ] Cache shared verified in staging

@say Confirm cuts ttfb and wrap suspense before shipping.
