---
app: md2video
version: 1
title: Step Functions Retry Patterns
format: wide
theme: light
accent: "#189079"
transition: sheet
voice: bf_emma
music: none
---

# Step Functions Retry Patterns

@use title

Orchestrate multi-step workflows with backoff

@say Coordinate payment, email, and rollback tasks in AWS Step Functions with built-in retry handling.

## Key points to watch

@use cards

- :network: Visual state: Inspect every failed step clearly
- :save: Catch blocks: Run compensating rollback tasks
- :file-text: Standard vs Express: Pick based on duration

@say Visual state, Inspect every failed step clearly
@say Catch blocks, Run compensating rollback tasks
@say Standard vs Express, Pick based on duration

## Practical example

@use code

```json
"Retry": [{
  "ErrorEquals": ["States.Timeout"],
  "IntervalSeconds": 2,
  "BackoffRate": 2.0,
  "MaxAttempts": 3
}]
```

@say Orchestrate multi-step workflows with backoff

## Rollout checklist

@use checklist

- [x] Visual state verified in staging
- [ ] Catch blocks verified in staging
- [ ] Standard vs Express verified in staging

@say Confirm visual state and catch blocks before shipping.
