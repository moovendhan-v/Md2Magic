---
app: md2video
version: 1
title: Fix Broken Cron Jobs Cleanly
format: tall
theme: dark
accent: "#3cccd7"
transition: push
voice: am_michael
music: none
---

# Fix Broken Cron Jobs Cleanly

@use title

Set explicit PATH, full binaries, and overlap locks

@say Cron runs with a tiny environment — always wrap jobs in flock and log stdout/stderr explicitly.

## Why it matters

@use cards

- :server: flock prevents overlap: Stops slow jobs piling up
- :network: Full paths: Never assume node is in cron PATH
- :save: UTC clarity: Check server timezone before scheduling

@say flock prevents overlap, Stops slow jobs piling up
@say Full paths, Never assume node is in cron PATH
@say UTC clarity, Check server timezone before scheduling

## Quick snippet

@use code

```text
0 3 * * * /usr/bin/flock -n /tmp/job.lock /opt/job.sh >> /var/log/job.log 2>&1
```

@say Cron runs with a tiny environment — always wrap jobs in flock and log stdout/stderr explicitly.

## The takeaway

@use words

Set explicit PATH, full binaries, and overlap locks

@say Keep fix broken cron jobs cleanly simple, repeatable, and verified in CI.
