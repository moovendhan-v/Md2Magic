---
app: md2video
version: 1
title: Promise.all vs Promise.allSettled
format: wide
theme: dark
accent: "#d93a3f"
transition: dip
voice: af_heart
music: none
---

# Promise.all vs Promise.allSettled

@use title

Handle partial failures cleanly in parallel async calls

@say Use Promise.allSettled when one failing request should not discard results from healthy siblings.

## Key points to watch

@use cards

- :server: all fails fast: Rejects on first error immediately
- :network: allSettled collects: Inspect every fulfilled or rejected
- :save: Use Promise.any: Resolve with first healthy mirror

@say all fails fast, Rejects on first error immediately
@say allSettled collects, Inspect every fulfilled or rejected
@say Use Promise.any, Resolve with first healthy mirror

## Practical example

@use code

```js
const res = await Promise.allSettled([fetchA(), fetchB()]);
const ok = res.filter((r) => r.status === "fulfilled");
```

@say Handle partial failures cleanly in parallel async calls

## Rollout checklist

@use checklist

- [x] all fails fast verified in staging
- [ ] allSettled collects verified in staging
- [ ] Use Promise.any verified in staging

@say Confirm all fails fast and allsettled collects before shipping.
