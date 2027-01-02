---
app: md2image
version: 1
title: Lock Private S3 Behind CloudFront OAC
sizes: carousel
theme: light
accent: "#17c480"
background: grid
font: clean
---

# Lock Private S3 Behind CloudFront **OAC**

@use title
@label AWS

Stop users bypassing your CDN to hit S3 directly

## Key takeaways

@use cards
@background plain

- :activity: Modern standard: Replaces deprecated OAI
- :check: Supports KMS: Works with SSE-KMS encrypted buckets
- :circle-check: Strict policy: Deny direct anonymous GETs

## Quick reference

@use code

```json
Condition: {
  "StringEquals": { "AWS:SourceArn": "arn:aws:cloudfront::..." }
}
```

## Action checklist

@use checklist
@background plain

- [x] Modern standard checked
- [ ] Supports KMS checked
- [ ] Strict policy checked

## Save this **AWS** note

@use title
@background field

Stop users bypassing your CDN to hit S3 directly

@button Bookmark for later

```caption
Replace legacy OAI with Origin Access Control so only your CloudFront distribution reads S3.

Stop users bypassing your CDN to hit S3 directly

#cloudfrontoac #privates3 #aws
```
