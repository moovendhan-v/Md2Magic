---
app: md2video
version: 1
title: Catch Hidden CPU Loops with Continuous Profiling
format: tall
theme: dark
accent: "#ed6d31"
transition: fade
voice: af_heart
music: none
---

# Catch Hidden CPU Loops with Continuous Profiling

@use title

Track live flamegraphs over time with low overhead

@say Run eBPF or language profilers continuously to spot regressions shipped in last week's deploy.

## Why it matters

@use cards

- :tag: Find unknown unknowns: Catches leaks tests missed
- :database: Low cost: Minimal overhead when sampled steadily
- :server: Link traces: Connect slow span straight to hot line

@say Find unknown unknowns, Catches leaks tests missed
@say Low cost, Minimal overhead when sampled steadily
@say Link traces, Connect slow span straight to hot line

## Quick snippet

@use code

```text
Compare deploy v1.8 vs v1.9 flamegraphs side by side
See exact function whose CPU share jumped
```

@say Run eBPF or language profilers continuously to spot regressions shipped in last week's deploy.

## The takeaway

@use words

Track live flamegraphs over time with low overhead

@say Keep catch hidden cpu loops with continuous profiling simple, repeatable, and verified in CI.
