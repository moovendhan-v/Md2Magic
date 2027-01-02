---
app: md2video
version: 1
title: Standard API Errors with RFC 9457
format: square
theme: light
accent: "#176ec4"
transition: circle
voice: bf_emma
music: none
---

# Standard API Errors with RFC 9457

@use title

Adopt Problem Details JSON instead of ad-hoc error shapes

@say Return consistent type, title, status, detail, and instance fields on every error response.

## Practical example

@use code

```json
{
  "type": "https://api.example.com/errors/quota",
  "title": "Quota exceeded",
  "status": 429,
  "detail": "Limit of 100 exports reached."
}
```

@say Adopt Problem Details JSON instead of ad-hoc error shapes

## Step by step

@use steps

1. Standard fields: Baseline current behavior first.
2. Content-Type: Make the smallest safe change.
3. Safe detail: Monitor after rollout.

@say Start by checking standard fields.
@say Apply content-type carefully.
@say Finish with safe detail and watch metrics.

## Remember this

@use cards

- :layers: Standard fields: SDKs parse errors uniformly
- :gauge: Content-Type: Use application/problem+json
- :clock: Safe detail: Never include stack traces or secrets

@say Standard fields, SDKs parse errors uniformly
@say Content-Type, Use application/problem+json
@say Safe detail, Never include stack traces or secrets
