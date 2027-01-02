---
app: md2video
version: 1
title: Use Provider Aliases for Multi-Region
format: wide
theme: dark
accent: "#dd4b53"
transition: dip
voice: af_heart
music: none
---

# Use Provider Aliases for Multi-Region

@use title

Manage CloudFront ACM certs in us-east-1 cleanly

@say Define aliased AWS providers to create global edge certs and DR buckets in one stack.

## Key points to watch

@use cards

- :refresh-cw: Explicit alias: Pass provider = aws.us_east_1 explicitly
- :eye: Global certs: Required for CloudFront TLS certificates
- :tag: Clean DR: Mirror buckets across regions side by side

@say Explicit alias, Pass provider = aws.us_east_1 explicitly
@say Global certs, Required for CloudFront TLS certificates
@say Clean DR, Mirror buckets across regions side by side

## Practical example

@use code

```hcl
provider "aws" {
  alias  = "us_east_1"
  region = "us-east-1"
}
```

@say Manage CloudFront ACM certs in us-east-1 cleanly

## Rollout checklist

@use checklist

- [x] Explicit alias verified in staging
- [ ] Global certs verified in staging
- [ ] Clean DR verified in staging

@say Confirm explicit alias and global certs before shipping.
