---
app: md2video
version: 1
title: Route Telemetry via the OTel Collector
format: square
theme: dark
accent: "#58c7da"
transition: circle
voice: af_heart
music: none
---

# Route Telemetry via the OTel Collector

@use title

Decouple app instrumentation from vendor lock-in

@say Send OTLP traces and metrics to a local collector that batches, scrubs PII, and exports flexibly.

## Practical example

@use code

```text
App (OTLP) -> OTel Collector (scrub, batch, sample) -> Backend
```

@say Decouple app instrumentation from vendor lock-in

## Step by step

@use steps

1. Zero lock-in: Baseline current behavior first.
2. Scrub secrets: Make the smallest safe change.
3. Lower overhead: Monitor after rollout.

@say Start by checking zero lock-in.
@say Apply scrub secrets carefully.
@say Finish with lower overhead and watch metrics.

## Remember this

@use cards

- :gauge: Zero lock-in: Switch Jaeger, Tempo, or Datadog via config
- :clock: Scrub secrets: Strip auth headers centrally before export
- :refresh-cw: Lower overhead: Async batching offloads app threads

@say Zero lock-in, Switch Jaeger, Tempo, or Datadog via config
@say Scrub secrets, Strip auth headers centrally before export
@say Lower overhead, Async batching offloads app threads
