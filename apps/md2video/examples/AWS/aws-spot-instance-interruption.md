---
app: md2video
version: 1
title: Handle EC2 Spot Interruptions
format: square
theme: light
accent: "#4dc71f"
transition: cut
voice: bm_george
music: none
---

# Handle EC2 Spot Interruptions

@use title

Save compute cost safely with two-minute drain hooks

@say Listen for the two-minute Spot interruption warning to cordon nodes and flush queued work cleanly.

## Practical example

@use terminal

```console
$ curl -H "X-aws-ec2-metadata-token: $TOK" \
  http://169.254.169.254/latest/meta-data/spot/instance-action
```

@say Save compute cost safely with two-minute drain hooks

## Step by step

@use steps

1. Stateless only: Baseline current behavior first.
2. Diversify pools: Make the smallest safe change.
3. Graceful exit: Monitor after rollout.

@say Start by checking stateless only.
@say Apply diversify pools carefully.
@say Finish with graceful exit and watch metrics.

## Remember this

@use cards

- :eye: Stateless only: Ideal for batch and CI runners
- :tag: Diversify pools: Mix multiple instance families
- :database: Graceful exit: Checkpoint work within 120 seconds

@say Stateless only, Ideal for batch and CI runners
@say Diversify pools, Mix multiple instance families
@say Graceful exit, Checkpoint work within 120 seconds
