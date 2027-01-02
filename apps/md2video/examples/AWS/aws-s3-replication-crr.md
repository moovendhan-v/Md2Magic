---
app: md2video
version: 1
title: S3 Cross-Region Replication
format: wide
theme: light
accent: "#949c21"
transition: dip
voice: bm_george
music: none
---

# S3 Cross-Region Replication

@use title

Keep critical buckets resilient across regions

@say Replicate versioned S3 objects asynchronously to a backup region for disaster recovery.

## Key points to watch

@use cards

- :clock: Versioning required: Enable on source and replica
- :refresh-cw: RTO/RPO: Check Replication Time Control
- :eye: IAM role: Scope strictly to replication actions

@say Versioning required, Enable on source and replica
@say RTO/RPO, Check Replication Time Control
@say IAM role, Scope strictly to replication actions

## Practical example

@use code

```hcl
destination {
  bucket        = aws_s3_bucket.dr.arn
  storage_class = "STANDARD_IA"
}
```

@say Keep critical buckets resilient across regions

## Rollout checklist

@use checklist

- [x] Versioning required verified in staging
- [ ] RTO/RPO verified in staging
- [ ] IAM role verified in staging

@say Confirm versioning required and rto/rpo before shipping.
