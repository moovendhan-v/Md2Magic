---
app: md2video
version: 1
title: Block Webhook Replay Attacks
format: tall
theme: dark
accent: "#58de35"
transition: fade
voice: af_heart
music: none
---

# Block Webhook Replay Attacks

@use title

Enforce a tight five-minute timestamp tolerance

@say Verify both HMAC signature and event timestamp so captured requests cannot replay hours later.

## Why it matters

@use cards

- :server: Sign timestamp: Include timestamp inside HMAC input
- :network: Deduplicate ID: Track recent event IDs in Redis
- :save: Sync clocks: Keep servers aligned via NTP

@say Sign timestamp, Include timestamp inside HMAC input
@say Deduplicate ID, Track recent event IDs in Redis
@say Sync clocks, Keep servers aligned via NTP

## Quick snippet

@use code

```ts
if (Math.abs(Date.now() / 1000 - ts) > 300) {
  throw new Error("Webhook timestamp expired");
}
```

@say Verify both HMAC signature and event timestamp so captured requests cannot replay hours later.

## The takeaway

@use words

Enforce a tight five-minute timestamp tolerance

@say Keep block webhook replay attacks simple, repeatable, and verified in CI.
