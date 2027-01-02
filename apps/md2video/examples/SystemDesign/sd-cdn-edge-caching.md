---
app: md2video
version: 1
title: Offload Static & Public Reads with a CDN
format: wide
theme: dark
accent: "#2387e7"
transition: wipe
voice: af_heart
music: none
---

# Offload Static & Public Reads with a CDN

@use title

Serve assets from points of presence near every user

@say Put a CDN in front of S3, images, and public API GETs to slash origin load and RTT.

## Key points to watch

@use cards

- :save: Lower TTFB: Shorter physical distance for TLS & bytes
- :file-text: DDoS shield: Edge absorbs floods before origin
- :activity: Version URLs: Immutable hashes prevent stale deploys

@say Lower TTFB, Shorter physical distance for TLS & bytes
@say DDoS shield, Edge absorbs floods before origin
@say Version URLs, Immutable hashes prevent stale deploys

## Practical example

@use code

```text
User -> nearest Edge POP (hit: fast) -> Origin (miss only)
```

@say Serve assets from points of presence near every user

## Rollout checklist

@use checklist

- [x] Lower TTFB verified in staging
- [ ] DDoS shield verified in staging
- [ ] Version URLs verified in staging

@say Confirm lower ttfb and ddos shield before shipping.
