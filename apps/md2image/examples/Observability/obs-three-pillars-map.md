---
app: md2image
version: 1
title: Logs vs Metrics vs Traces Cheat Sheet
sizes: square, linkedin
theme: dark
accent: "#18dc90"
background: dots
font: mono
---

# Logs vs Metrics vs Traces Cheat **Sheet**

@use title
@label Observability

Know which observability signal answers which question

## Step by step

@use steps
@background plain

1. Correlate all 3: Carry traceId + requestId everywhere
2. Right tool: Don't build dashboards solely from logs
3. Budget smart: Sample routine fast successes

## At a glance

@use code

```text
Metrics: "Is something wrong?"     (cheap, trendable)
Traces:  "Where is it slow?"       (request timeline)
Logs:    "Why did this call fail?" (rich context)
```

## Quick check

@use checklist
@background plain

- [x] Correlate all 3 checked
- [ ] Right tool checked
- [ ] Budget smart checked

## Keep it **simple**

@use punch

```caption
Use metrics to detect spikes, traces to pinpoint slow hops, and logs to read exact error context.

Know which observability signal answers which question

#logsmetricstraces #observability
```
