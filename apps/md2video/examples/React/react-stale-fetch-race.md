---
app: md2video
version: 1
title: Fix Out-of-Order Search Results
format: tall
theme: dark
accent: "#27ec63"
transition: push
voice: af_heart
music: none
---

# Fix Out-of-Order Search Results

@use title

Ignore stale responses when typing fast in React

@say Combine AbortController with a cleanup function inside useEffect so old queries never win.

## Why it matters

@use cards

- :server: Fast typer safe: Old slow response is cancelled
- :network: Better yet: Use TanStack Query for caching + dedup
- :save: Skip setState: Avoid updating state on aborted call

@say Fast typer safe, Old slow response is cancelled
@say Better yet, Use TanStack Query for caching + dedup
@say Skip setState, Avoid updating state on aborted call

## Quick snippet

@use code

```tsx
useEffect(() => {
  const ctrl = new AbortController();
  search(q, ctrl.signal).then(setRows).catch(() => {});
  return () => ctrl.abort();
}, [q]);
```

@say Combine AbortController with a cleanup function inside useEffect so old queries never win.

## The takeaway

@use words

Ignore stale responses when typing fast in React

@say Keep fix out-of-order search results simple, repeatable, and verified in CI.
