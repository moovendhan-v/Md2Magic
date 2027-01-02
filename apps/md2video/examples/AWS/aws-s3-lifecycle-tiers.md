---
app: md2video
version: 1
title: S3 Lifecycle Storage Tiers
format: tall
theme: dark
accent: "#c050e2"
transition: fade
voice: af_heart
music: none
---

# S3 Lifecycle Storage Tiers

@use title

Cut object storage spend automatically

@say Move aging logs and backups from S3 Standard into Infrequent Access and Glacier automatically.

## Why it matters

@use cards

- :gauge: Hot reads: Stay in S3 Standard
- :clock: Infrequent data: Move after 30 days
- :refresh-cw: Compliance archives: Expire or send to Glacier

@say Hot reads, Stay in S3 Standard
@say Infrequent data, Move after 30 days
@say Compliance archives, Expire or send to Glacier

## Quick snippet

@use code

```hcl
transition {
  days          = 30
  storage_class = "STANDARD_IA"
}
```

@say Move aging logs and backups from S3 Standard into Infrequent Access and Glacier automatically.

## The takeaway

@use words

Cut object storage spend automatically

@say Keep s3 lifecycle storage tiers simple, repeatable, and verified in CI.
