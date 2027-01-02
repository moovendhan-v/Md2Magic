---
app: md2video
version: 1
title: Speed Up Mongoose with .lean()
format: square
theme: dark
accent: "#c92cb6"
transition: cut
voice: af_heart
music: none
---

# Speed Up Mongoose with .lean()

@use title

Skip heavy document hydration on read-only queries

@say Call .lean() on read endpoints when you do not need Mongoose save methods or getters.

## Practical example

@use code

```ts
const posts = await Post.find({ live: true }).lean();
```

@say Skip heavy document hydration on read-only queries

## Step by step

@use steps

1. Plain objects: Baseline current behavior first.
2. Read-only APIs: Make the smallest safe change.
3. Typed TS: Monitor after rollout.

@say Start by checking plain objects.
@say Apply read-only apis carefully.
@say Finish with typed ts and watch metrics.

## Remember this

@use cards

- :circle-check: Plain objects: Much lower memory and CPU overhead
- :layers: Read-only APIs: Perfect for GET JSON responses
- :gauge: Typed TS: Pairs cleanly with explicit interfaces

@say Plain objects, Much lower memory and CPU overhead
@say Read-only APIs, Perfect for GET JSON responses
@say Typed TS, Pairs cleanly with explicit interfaces
