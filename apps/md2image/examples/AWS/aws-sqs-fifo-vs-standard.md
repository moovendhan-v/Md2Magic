---
app: md2image
version: 1
title: SQS Standard vs FIFO Queues
sizes: square, linkedin
theme: light
accent: "#189089"
background: glow
font: clean
---

# SQS Standard vs FIFO **Queues**

@use title
@label AWS

Pick ordering and deduplication vs unlimited throughput

## Step by step

@use steps
@background plain

1. MessageGroupId: Parallelize FIFO across tenant/user IDs
2. Dedup window: 5-minute automatic duplicate filter
3. Cost note: Standard stays cheaper for high volume

## At a glance

@use code

```text
Standard: nearly unlimited TPS, at-least-once, best-effort order
FIFO:     strict order per group, exact deduplication
```

## Quick check

@use checklist
@background plain

- [x] MessageGroupId checked
- [ ] Dedup window checked
- [ ] Cost note checked

## Keep it **simple**

@use punch

```caption
Use Standard queues for scalable idempotent work and FIFO only when strict order matters.

Pick ordering and deduplication vs unlimited throughput

#sqsfifovsstandard #messageordering #aws
```
