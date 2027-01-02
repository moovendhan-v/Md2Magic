---
app: md2image
version: 1
title: Find Slow Components in React Profiler
sizes: github, blog
theme: light
accent: "#5a10cb"
background: grid
font: narrow
---

# Find Slow Components in React **Profiler**

@use title
@label React

Capture flamegraphs before optimizing blindly

## Key takeaways

@use cards
@background plain

- :activity: No cargo-cult: Skip useless useCallback everywhere
- :check: Measure gain: Re-record to prove speedup worked
- :circle-check: Dev build note: Verify prod bundle timings too

## Quick reference

@use code

```text
1. Record user interaction in Profiler tab
2. Find tallest yellow/orange bar
3. Check 'Why did this render?'
4. Move state down or memoize only that hotspot
```

## Action checklist

@use checklist
@background plain

- [x] No cargo-cult checked
- [ ] Measure gain checked
- [ ] Dev build note checked

## Save this **React** note

@use title
@background field

Capture flamegraphs before optimizing blindly

@button Bookmark for later

```caption
Look at render duration and 'Why did this render?' inside React DevTools Profiler.

Capture flamegraphs before optimizing blindly

#reactdevtoolsprofiler #flamegraph
```
