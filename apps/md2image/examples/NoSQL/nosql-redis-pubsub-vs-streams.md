---
app: md2image
version: 1
title: Redis Pub/Sub vs Streams vs SQS
sizes: square, linkedin
theme: light
accent: "#133995"
background: glow
font: narrow
---

# Redis Pub/Sub vs Streams vs **SQS**

@use title
@label NoSQL

Pick the right messaging tool so events never vanish

## Step by step

@use steps
@background plain

1. Presence & WS: Pub/Sub shines for live notifications
2. Jobs & orders: Always choose durable queues
3. Size aware: Trim Redis Streams with MAXLEN ~

## At a glance

@use code

```text
Pub/Sub: ephemeral live fan-out (missed if offline)
Streams: durable log + consumer groups + ACKs
SQS:     managed cloud queue + built-in DLQ
```

## Quick check

@use checklist
@background plain

- [x] Presence & WS checked
- [ ] Jobs & orders checked
- [ ] Size aware checked

## Keep it **simple**

@use punch

```caption
Know when fire-and-forget Pub/Sub fits versus durable Streams consumer groups or SQS.

Pick the right messaging tool so events never vanish

#redispubsubvsstreams #sqs
```
