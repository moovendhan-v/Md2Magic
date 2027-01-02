---
app: md2video
version: 1
title: Measure Before Adding useMemo
format: tall
theme: light
accent: "#9c1641"
transition: push
voice: bf_emma
music: none
---

# Measure Before Adding useMemo

@use title

Keep components readable by memoizing only hot paths

@say Avoid wrapping every tiny expression in useMemo; profile first with React DevTools Profiler.

## Why it matters

@use cards

- :check: Memo has cost: Allocation and dep comparison run every render
- :circle-check: Good use: Expensive filters or stable context values
- :layers: React Compiler: Reduces manual memoization noise

@say Memo has cost, Allocation and dep comparison run every render
@say Good use, Expensive filters or stable context values
@say React Compiler, Reduces manual memoization noise

## Quick snippet

@use code

```tsx
const sorted = useMemo(() => heavySort(rows), [rows]);
```

@say Avoid wrapping every tiny expression in useMemo; profile first with React DevTools Profiler.

## The takeaway

@use words

Keep components readable by memoizing only hot paths

@say Keep measure before adding usememo simple, repeatable, and verified in CI.
