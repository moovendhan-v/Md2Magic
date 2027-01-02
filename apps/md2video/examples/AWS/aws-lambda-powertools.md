---
app: md2video
version: 1
title: AWS Lambda Powertools Setup
format: square
theme: dark
accent: "#5d16df"
transition: cut
voice: am_michael
music: none
---

# AWS Lambda Powertools Setup

@use title

Add structured logs, traces, and metrics fast

@say Use Lambda Powertools to standardize observability and idempotency across serverless handlers.

## Practical example

@use code

```ts
import { Logger } from "@aws-lambda-powertools/logger";
const logger = new Logger({ serviceName: "orders" });
```

@say Add structured logs, traces, and metrics fast

## Step by step

@use steps

1. Correlation ID: Baseline current behavior first.
2. Metrics EMF: Make the smallest safe change.
3. Idempotency: Monitor after rollout.

@say Start by checking correlation id.
@say Apply metrics emf carefully.
@say Finish with idempotency and watch metrics.

## Remember this

@use cards

- :circle-check: Correlation ID: Attach API Gateway request ID
- :layers: Metrics EMF: Emit zero-latency CloudWatch metrics
- :gauge: Idempotency: Built-in DynamoDB dedup decorator

@say Correlation ID, Attach API Gateway request ID
@say Metrics EMF, Emit zero-latency CloudWatch metrics
@say Idempotency, Built-in DynamoDB dedup decorator
