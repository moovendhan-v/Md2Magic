---
app: md2image
version: 1
title: Five-Step Triage for Sudden API Latency
sizes: story, instagram
theme: dark
accent: "#7c49d4"
background: plain
font: bold
---

# Five-Step Triage for Sudden API **Latency**

@use title
@label Observability

Isolate DNS, traffic spike, deploy, DB, and third-party hops

## Step by step

@use steps
@background dots

1. Deploy first: Recent changes cause the majority of spikes
2. Compare baseline: View same hour last week
3. Mitigate first: Roll back before deep profiling

## At a glance

@use code

```text
1. Did a deploy or config change just roll out?
2. Did request volume spike suddenly?
3. Is DB CPU, locks, or pool wait high?
4. Is one external API slow?
5. Check GC pauses & container CPU throttling
```

## Quick check

@use checklist
@background dots

- [x] Deploy first checked
- [ ] Compare baseline checked
- [ ] Mitigate first checked

## Keep it **simple**

@use punch

```caption
Follow a calm repeatable checklist instead of randomly restarting pods.

Isolate DNS, traffic spike, deploy, DB, and third-party hops

#apilatencytriage #debugging
```
