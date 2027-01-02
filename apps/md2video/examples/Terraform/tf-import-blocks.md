---
app: md2video
version: 1
title: Import Existing Cloud Resources
format: wide
theme: light
accent: "#54a716"
transition: wipe
voice: bm_george
music: none
---

# Import Existing Cloud Resources

@use title

Bring console-created resources under Terraform cleanly

@say Use declarative import blocks and generate config instead of error-prone manual state imports.

## Key points to watch

@use cards

- :clock: Plan first: Preview exact diff before applying
- :refresh-cw: Zero drift: Match tags and defaults accurately
- :eye: Remove after: Delete block once committed in state

@say Plan first, Preview exact diff before applying
@say Zero drift, Match tags and defaults accurately
@say Remove after, Delete block once committed in state

## Practical example

@use code

```hcl
import {
  to = aws_s3_bucket.legacy
  id = "acme-legacy-assets"
}
```

@say Bring console-created resources under Terraform cleanly

## Rollout checklist

@use checklist

- [x] Plan first verified in staging
- [ ] Zero drift verified in staging
- [ ] Remove after verified in staging

@say Confirm plan first and zero drift before shipping.
