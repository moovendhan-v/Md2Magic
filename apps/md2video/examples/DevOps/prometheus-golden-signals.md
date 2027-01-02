---
app: md2video
version: 1
title: Alert on the four golden signals
format: square
theme: dark
accent: "#ca8a04"
transition: fade
voice: am_michael
music: none
---

# Alert on the four golden signals

@use title

Page engineers for user pain, not harmless CPU spikes

@say High CPU alone does not mean users are unhappy. The four golden signals measure whether your service is actually healthy from the outside.

## The four signals

@use cards

- :clock: Latency: Track p95 and p99, not averages
- :activity: Traffic: Requests or messages per second
- :circle-x: Errors: Failed responses and timeouts
- :gauge: Saturation: How full CPU, RAM, or queues are

@say Averages hide slow outliers. Measure p95 or p99 latency on errors and successes separately.

## Alert on symptoms

@use compare

| Alert style | Example | Worth paging? |
| --- | --- | --- |
| Cause-based | CPU > 80% for 5m | Usually no |
| Symptom-based | 5xx rate > 2% for 5m | Yes |
| Burn-rate | Error budget draining fast | Yes |

@say Cause alerts help debug dashboards; symptom alerts tell you when real customers feel pain.

## Keep alerts actionable

@use words

Every page needs a runbook link and a clear first step.

@say Delete alerts nobody acts on so real outages never get ignored.
