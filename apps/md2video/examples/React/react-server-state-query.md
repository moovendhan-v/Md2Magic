---
app: md2video
version: 1
title: Separate Server State from UI State
format: tall
theme: light
accent: "#2793aa"
transition: zoom
voice: bf_emma
music: none
---

# Separate Server State from UI State

@use title

Stop manually writing loading/error/refetch in useEffect

@say Use TanStack Query or SWR for caching, deduplication, background refetch, and retries.

## Why it matters

@use cards

- :file-text: No boilerplate: Drops repetitive loading flags
- :activity: Auto cache: Instant back-navigation UX
- :check: Freshness: Tune staleTime to match data volatility

@say No boilerplate, Drops repetitive loading flags
@say Auto cache, Instant back-navigation UX
@say Freshness, Tune staleTime to match data volatility

## Quick snippet

@use code

```tsx
const { data, isPending } = useQuery({
  queryKey: ["orders", id],
  queryFn: () => getOrders(id),
});
```

@say Use TanStack Query or SWR for caching, deduplication, background refetch, and retries.

## The takeaway

@use words

Stop manually writing loading/error/refetch in useEffect

@say Keep separate server state from ui state simple, repeatable, and verified in CI.
