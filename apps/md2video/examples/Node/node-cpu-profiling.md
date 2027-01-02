---
app: md2video
version: 1
title: Profile Slow Node Routes with --cpu-prof
format: wide
theme: dark
accent: "#9447eb"
transition: dip
voice: af_heart
music: none
---

# Profile Slow Node Routes with --cpu-prof

@use title

Find exact hot functions instead of optimizing blindly

@say Capture a V8 CPU profile during a load test and open the flamegraph in DevTools.

## Key points to watch

@use cards

- :gauge: Flamegraph truth: Wide bars show real CPU bottlenecks
- :clock: Short capture: Profile under steady representative load
- :refresh-cw: Never guess: Often one regex or JSON clone dominates

@say Flamegraph truth, Wide bars show real CPU bottlenecks
@say Short capture, Profile under steady representative load
@say Never guess, Often one regex or JSON clone dominates

## Practical example

@use terminal

```console
$ node --cpu-prof dist/server.js
```

@say Find exact hot functions instead of optimizing blindly

## Rollout checklist

@use checklist

- [x] Flamegraph truth verified in staging
- [ ] Short capture verified in staging
- [ ] Never guess verified in staging

@say Confirm flamegraph truth and short capture before shipping.
