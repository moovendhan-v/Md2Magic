---
app: md2video
version: 1
title: CloudTrail Multi-Region Auditing
format: wide
theme: light
accent: "#7819c2"
transition: wipe
voice: bm_george
music: none
---

# CloudTrail Multi-Region Auditing

@use title

Record every API call across every AWS region

@say Enable an organization CloudTrail trail writing encrypted, immutable logs to a central S3 bucket.

## Key points to watch

@use cards

- :layers: Multi-region: Catch rogue resources anywhere
- :gauge: Digest check: Log file validation detects tampering
- :clock: Separate account: Lock logs in dedicated audit account

@say Multi-region, Catch rogue resources anywhere
@say Digest check, Log file validation detects tampering
@say Separate account, Lock logs in dedicated audit account

## Practical example

@use code

```hcl
resource "aws_cloudtrail" "org" {
  name                  = "org-audit"
  is_multi_region_trail = true
  enable_log_file_validation = true
}
```

@say Record every API call across every AWS region

## Rollout checklist

@use checklist

- [x] Multi-region verified in staging
- [ ] Digest check verified in staging
- [ ] Separate account verified in staging

@say Confirm multi-region and digest check before shipping.
