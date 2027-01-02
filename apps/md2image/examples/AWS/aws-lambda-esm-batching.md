---
app: md2image
version: 1
title: Tune SQS-to-Lambda Event Source Mapping
sizes: story, instagram
theme: dark
accent: "#43db4c"
background: plain
font: mono
---

# Tune SQS-to-Lambda Event Source **Mapping**

@use title
@label AWS

Control batch size and partial failure reporting safely

## Step by step

@use steps
@background dots

1. Partial retry: Return only failed message IDs
2. Batch window: Collect up to 5s to cut invocations
3. Max concurrency: Protect downstream APIs from bursts

## At a glance

@use code

```json
{ "batchItemFailures": [{ "itemIdentifier": "msg-7" }] }
```

## Quick check

@use checklist
@background dots

- [x] Partial retry checked
- [ ] Batch window checked
- [ ] Max concurrency checked

## Keep it **simple**

@use punch

```caption
Enable ReportBatchItemFailures so one bad record in a batch never forces retrying nine good ones.

Control batch size and partial failure reporting safely

#sqslambdapartialbatch #reportbatchitemfailures
```
