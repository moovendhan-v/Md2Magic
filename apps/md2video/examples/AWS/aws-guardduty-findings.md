---
app: md2video
version: 1
title: AWS GuardDuty Threat Detection
format: square
theme: dark
accent: "#e0cb52"
transition: circle
voice: am_michael
music: none
---

# AWS GuardDuty Threat Detection

@use title

Spot compromised keys and crypto mining automatically

@say Enable GuardDuty to analyze CloudTrail, VPC Flow, and DNS logs for anomalous behavior.

## Practical example

@use terminal

```console
$ aws guardduty list-findings --detector-id "$ID"
```

@say Spot compromised keys and crypto mining automatically

## Step by step

@use steps

1. Zero agents: Baseline current behavior first.
2. EventBridge route: Make the smallest safe change.
3. Multi-account: Monitor after rollout.

@say Start by checking zero agents.
@say Apply eventbridge route carefully.
@say Finish with multi-account and watch metrics.

## Remember this

@use cards

- :gauge: Zero agents: Runs passively on AWS telemetry
- :clock: EventBridge route: Alert Slack on High severity
- :refresh-cw: Multi-account: Centralize via Delegated Admin

@say Zero agents, Runs passively on AWS telemetry
@say EventBridge route, Alert Slack on High severity
@say Multi-account, Centralize via Delegated Admin
