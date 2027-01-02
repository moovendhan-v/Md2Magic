---
app: md2video
version: 1
title: Measure Durations with Monotonic Clocks
format: square
theme: light
accent: "#0d749c"
transition: cut
voice: bm_george
music: none
---

# Measure Durations with Monotonic Clocks

@use title

Stop NTP clock jumps from producing negative latencies

@say Use performance.now() or time.monotonic() for elapsed durations; reserve wall clocks for timestamps.

## Practical example

@use diff

```diff
-const ms = Date.now() - start;
+const ms = performance.now() - start;
```

@say Stop NTP clock jumps from producing negative latencies

## Step by step

@use steps

1. Never goes backward: Baseline current behavior first.
2. Sub-ms accuracy: Make the smallest safe change.
3. Wall for logs: Monitor after rollout.

@say Start by checking never goes backward.
@say Apply sub-ms accuracy carefully.
@say Finish with wall for logs and watch metrics.

## Remember this

@use cards

- :network: Never goes backward: Immune to NTP sync adjustments
- :save: Sub-ms accuracy: Better than coarse wall timestamps
- :file-text: Wall for logs: Still emit UTC ISO for event dates

@say Never goes backward, Immune to NTP sync adjustments
@say Sub-ms accuracy, Better than coarse wall timestamps
@say Wall for logs, Still emit UTC ISO for event dates
