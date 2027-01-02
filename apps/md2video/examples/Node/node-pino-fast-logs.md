---
app: md2video
version: 1
title: Emit Low-Overhead Logs with Pino
format: square
theme: light
accent: "#a38219"
transition: slide
voice: bm_george
music: none
---

# Emit Low-Overhead Logs with Pino

@use title

Keep JSON logging cheap under high request throughput

@say Use Pino with redaction paths so structured logs never stall the event loop or leak tokens.

## Practical example

@use code

```ts
const log = pino({
  redact: ["req.headers.authorization", "*.password"],
});
```

@say Keep JSON logging cheap under high request throughput

## Step by step

@use steps

1. Fast JSON: Baseline current behavior first.
2. Safe redact: Make the smallest safe change.
3. Pretty dev only: Monitor after rollout.

@say Start by checking fast json.
@say Apply safe redact carefully.
@say Finish with pretty dev only and watch metrics.

## Remember this

@use cards

- :clock: Fast JSON: Avoids heavy synchronous string formatting
- :refresh-cw: Safe redact: Automatically masks sensitive fields
- :eye: Pretty dev only: Pipe through pino-pretty locally

@say Fast JSON, Avoids heavy synchronous string formatting
@say Safe redact, Automatically masks sensitive fields
@say Pretty dev only, Pipe through pino-pretty locally
