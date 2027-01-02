---
app: md2video
version: 1
title: Fix Disk Full Outages Fast with df & du
format: square
theme: dark
accent: "#472ed1"
transition: slide
voice: af_heart
music: none
---

# Fix Disk Full Outages Fast with df & du

@use title

Spot both giant directories and deleted open log files

@say Check df -h, locate top folders via du, and look for unlinked giant files held open with lsof.

## Practical example

@use terminal

```console
$ df -h
$ du -xhd1 /var/log | sort -h
$ lsof +L1
```

@say Spot both giant directories and deleted open log files

## Step by step

@use steps

1. Deleted open trap: Baseline current behavior first.
2. Stay same mount: Make the smallest safe change.
3. Inodes too: Monitor after rollout.

@say Start by checking deleted open trap.
@say Apply stay same mount carefully.
@say Finish with inodes too and watch metrics.

## Remember this

@use cards

- :activity: Deleted open trap: Restart process holding unlinked log
- :check: Stay same mount: -x skips mounted network drives
- :circle-check: Inodes too: Check df -i when disk looks free

@say Deleted open trap, Restart process holding unlinked log
@say Stay same mount, -x skips mounted network drives
@say Inodes too, Check df -i when disk looks free
