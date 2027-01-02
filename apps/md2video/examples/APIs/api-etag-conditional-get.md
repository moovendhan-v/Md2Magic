---
app: md2video
version: 1
title: Save Bandwidth with ETags & 304
format: wide
theme: light
accent: "#219c2b"
transition: sheet
voice: bm_george
music: none
---

# Save Bandwidth with ETags & 304

@use title

Skip resending unchanged JSON using If-None-Match

@say Return an ETag hash on GET responses so clients receive tiny 304 Not Modified replies.

## Key points to watch

@use cards

- :clock: Less egress: Zero response body on cache hit
- :refresh-cw: Optimistic lock: Pair If-Match with PUT updates
- :eye: CDN friendly: Works seamlessly through CloudFront

@say Less egress, Zero response body on cache hit
@say Optimistic lock, Pair If-Match with PUT updates
@say CDN friendly, Works seamlessly through CloudFront

## Practical example

@use code

```http
GET /v1/config
If-None-Match: "v42-9f8a"

304 Not Modified
```

@say Skip resending unchanged JSON using If-None-Match

## Rollout checklist

@use checklist

- [x] Less egress verified in staging
- [ ] Optimistic lock verified in staging
- [ ] CDN friendly verified in staging

@say Confirm less egress and optimistic lock before shipping.
