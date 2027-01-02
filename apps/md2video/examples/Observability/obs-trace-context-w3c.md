---
app: md2video
version: 1
title: Forward traceparent Headers Automatically
format: tall
theme: dark
accent: "#871bda"
transition: push
voice: am_michael
music: none
---

# Forward traceparent Headers Automatically

@use title

Keep distributed traces connected across HTTP and queues

@say Propagate standard W3C traceparent headers through API calls, SQS messages, and cron jobs.

## Why it matters

@use cards

- :circle-check: Standard format: Works across Node, Python, Go, Java
- :layers: Queue friendly: Store inside message attributes
- :gauge: One search: Click from log line straight to full trace

@say Standard format, Works across Node, Python, Go, Java
@say Queue friendly, Store inside message attributes
@say One search, Click from log line straight to full trace

## Quick snippet

@use code

```http
traceparent: 00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01
```

@say Propagate standard W3C traceparent headers through API calls, SQS messages, and cron jobs.

## The takeaway

@use words

Keep distributed traces connected across HTTP and queues

@say Keep forward traceparent headers automatically simple, repeatable, and verified in CI.
