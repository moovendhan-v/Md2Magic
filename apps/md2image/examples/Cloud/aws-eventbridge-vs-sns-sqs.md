---
app: md2image
version: 1
title: EventBridge vs SNS vs SQS on AWS
sizes: infographic, carousel
theme: light
accent: "#a16207"
background: plain
font: bold
---

# **EventBridge vs SNS**<br>vs SQS on AWS

@use title
@label AWS Architecture

Three messaging tools, three very different jobs

## Compare them quickly

@use compare
@background dots

| Service | Pattern | Retries & DLQ |
| --- | --- | --- |
| SQS | 1-to-1 work queue | yes |
| SNS | 1-to-many fan-out | Per subscriber |
| EventBridge | Rule-based event bus | yes |

## How teams combine them

@use diagram

```md2arch
diagram architecture
direction right

eb "EventBridge" [icon: aws-eventbridge]
q1 "Billing SQS" [icon: aws-sqs]
q2 "Email SQS" [icon: aws-sqs]

1. eb -> q1 : Match order.paid
2. eb -> q2 : Match order.paid
```

## Quick rule of thumb

@use cards

- :layers: Pick SQS: When one worker pool processes jobs reliably
- :network: Pick SNS: High-throughput fan-out to many subscribers
- :sparkles: Pick EventBridge: Content-based routing across services or SaaS

## Watch out for traps

@use checklist
@background plain

- [x] Always attach a DLQ behind async consumers
- [x] Make subscribers idempotent for duplicate delivery
- [ ] Version event schemas cleanly before adding fields

## Route with **intent**

@use title
@background field

Use EventBridge or SNS to fan out, and SQS in front of workers that need buffering.

@button Save this AWS cheat sheet

```caption
Stop forcing one messaging service to do every job. Use SQS for reliable worker buffering, SNS for high-volume fan-out, and EventBridge when content-based rules connect multiple teams or SaaS webhooks.

#aws #architecture #sqs #eventbridge
```
