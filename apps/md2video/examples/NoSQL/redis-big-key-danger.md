---
app: md2video
version: 1
title: Find and Split Redis Big Keys
format: tall
theme: dark
accent: "#bd3ee0"
transition: fade
voice: af_heart
music: none
---

# Find and Split Redis Big Keys

@use title

Avoid event-loop stalls caused by megabyte hashes or lists

@say Use redis-cli --bigkeys to catch oversized values that block Redis during reads or deletes.

## Why it matters

@use cards

- :tag: Use UNLINK: Delete huge keys asynchronously off-thread
- :database: Shard hashes: Split giant collections into buckets
- :server: Cap list growth: Always trim streams and logs

@say Use UNLINK, Delete huge keys asynchronously off-thread
@say Shard hashes, Split giant collections into buckets
@say Cap list growth, Always trim streams and logs

## Quick snippet

@use terminal

```console
$ redis-cli --bigkeys
```

@say Use redis-cli --bigkeys to catch oversized values that block Redis during reads or deletes.

## The takeaway

@use words

Avoid event-loop stalls caused by megabyte hashes or lists

@say Keep find and split redis big keys simple, repeatable, and verified in CI.
