---
app: md2video
version: 1
title: Never Use async Inside Array.forEach
format: wide
theme: dark
accent: "#3595e9"
transition: wipe
voice: af_heart
music: none
---

# Never Use async Inside Array.forEach

@use title

Use for...of sequentially or Promise.all in parallel

@say forEach ignores returned promises, letting outer functions finish before async work completes.

## Key points to watch

@use cards

- :tag: Silent race: Outer code never waits for forEach
- :database: Sequential option: Use for (const id of ids) await save(id)
- :server: Error capture: Promise.all propagates rejections cleanly

@say Silent race, Outer code never waits for forEach
@say Sequential option, Use for (const id of ids) await save(id)
@say Error capture, Promise.all propagates rejections cleanly

## Practical example

@use diff

```diff
-ids.forEach(async (id) => await save(id));
+await Promise.all(ids.map((id) => save(id)));
```

@say Use for...of sequentially or Promise.all in parallel

## Rollout checklist

@use checklist

- [x] Silent race verified in staging
- [ ] Sequential option verified in staging
- [ ] Error capture verified in staging

@say Confirm silent race and sequential option before shipping.
