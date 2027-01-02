---
app: md2video
version: 1
title: Protect Downstreams with Bounded Queues
format: square
theme: light
accent: "#b51c3e"
transition: circle
voice: bm_george
music: none
---

# Protect Downstreams with Bounded Queues

@use title

Return 429 fast instead of letting memory grow forever

@say Put explicit max depths on queues and worker pools so slow dependencies shed excess load safely.

## Practical example

@use code

```text
Bounded queue full -> reject fast (429/503) instead of OOM crash
```

@say Return 429 fast instead of letting memory grow forever

## Step by step

@use steps

1. Predictable RAM: Baseline current behavior first.
2. Faster recovery: Make the smallest safe change.
3. Track depth: Monitor after rollout.

@say Start by checking predictable ram.
@say Apply faster recovery carefully.
@say Finish with track depth and watch metrics.

## Remember this

@use cards

- :file-text: Predictable RAM: Caps worst-case buffering explicitly
- :activity: Faster recovery: System drains cleanly once blip ends
- :check: Track depth: Alert when queue fills steadily

@say Predictable RAM, Caps worst-case buffering explicitly
@say Faster recovery, System drains cleanly once blip ends
@say Track depth, Alert when queue fills steadily
