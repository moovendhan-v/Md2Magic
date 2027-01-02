---
app: md2video
version: 1
title: EventBridge Scheduler Cron Jobs
format: tall
theme: dark
accent: "#e58d2e"
transition: zoom
voice: am_michael
music: none
---

# EventBridge Scheduler Cron Jobs

@use title

Replace fragile cron servers with managed schedules

@say Trigger Lambda, SQS, or ECS tasks reliably with timezone-aware EventBridge Scheduler rules.

## Why it matters

@use cards

- :server: Timezones: Native DST-safe schedule expressions
- :network: Flexible window: Spread bursty top-of-hour jobs
- :save: Dead-letter queue: Catch failed target deliveries

@say Timezones, Native DST-safe schedule expressions
@say Flexible window, Spread bursty top-of-hour jobs
@say Dead-letter queue, Catch failed target deliveries

## Quick snippet

@use code

```hcl
schedule_expression          = "cron(0 9 * * ? *)"
schedule_expression_timezone = "Asia/Kolkata"
```

@say Trigger Lambda, SQS, or ECS tasks reliably with timezone-aware EventBridge Scheduler rules.

## The takeaway

@use words

Replace fragile cron servers with managed schedules

@say Keep eventbridge scheduler cron jobs simple, repeatable, and verified in CI.
