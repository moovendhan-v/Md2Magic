---
app: md2video
version: 1
title: Invalidate Related Cache Keys Cleanly
format: tall
theme: dark
accent: "#3a34d5"
transition: fade
voice: am_michael
music: none
---

# Invalidate Related Cache Keys Cleanly

@use title

Track dependent keys with version counters or tags

@say Bump a tenant or list version prefix instead of hunting down thousands of individual cache keys.

## Why it matters

@use cards

- :save: O(1) bust: Increment one counter to invalidate group
- :file-text: Old keys expire: TTL cleans superseded entries
- :activity: Simple code: No brittle wildcard SCAN deletes

@say O(1) bust, Increment one counter to invalidate group
@say Old keys expire, TTL cleans superseded entries
@say Simple code, No brittle wildcard SCAN deletes

## Quick snippet

@use code

```ts
const ver = await redis.get(`ver:tenant:${id}`);
const key = `tenant:${id}:v${ver}:menu`;
```

@say Bump a tenant or list version prefix instead of hunting down thousands of individual cache keys.

## The takeaway

@use words

Track dependent keys with version counters or tags

@say Keep invalidate related cache keys cleanly simple, repeatable, and verified in CI.
