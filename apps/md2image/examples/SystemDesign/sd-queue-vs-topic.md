---
app: md2image
version: 1
title: Message Queue vs Pub/Sub Topic
sizes: square, linkedin
theme: dark
accent: "#5ae345"
background: gradient
font: bold
---

# Message Queue vs Pub/Sub **Topic**

@use title
@label SystemDesign

Pick point-to-point buffering versus one-to-many broadcast

## Step by step

@use steps
@background plain

1. Combine both: Topic fans out into dedicated worker queues
2. Decouple teams: New subscriber needs zero producer edits
3. Always DLQ: Capture poison messages on every queue

## At a glance

@use code

```text
Queue (SQS):      1 producer -> 1 worker processes each job
Topic (SNS/Bus):  1 producer -> N subscribers each get copy
```

## Quick check

@use checklist
@background plain

- [x] Combine both checked
- [ ] Decouple teams checked
- [ ] Always DLQ checked

## Keep it **simple**

@use punch

```caption
Use queues when each job runs once; use topics when multiple independent services react.

Pick point-to-point buffering versus one-to-many broadcast

#queuevstopic #sqssns #systemdesign
```
