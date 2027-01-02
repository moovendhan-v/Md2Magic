---
app: md2image
version: 1
title: Speed up apps with CloudFront caching
sizes: carousel, blog
theme: light
accent: "#b45309"
background: grid
font: bold
---

# Speed up apps with<br>**CloudFront caching**

@use title
@label AWS Edge

Serve static and cacheable API traffic right from the edge

## Set smart Cache-Control headers

@use code
@background plain

```http headers.http
# Fingerprinted JS/CSS bundles
Cache-Control: public, max-age=31536000, immutable

# HTML pages & dynamic JSON
Cache-Control: public, max-age=0, s-maxage=60
```

## Keep cache keys minimal

@use cards

- :tag: Forward only used headers: Extra headers fragment the cache
- :filter: Skip unused cookies: Unrelated cookies kill hit ratio
- :hash: Version filenames: Avoid wildcard invalidations on deploy

## Cache mistake vs fix

@use versus
@background plain

### Hurts hit ratio

- Caching all query strings
- Forwarding Authorization blindly
- Invalidating /* every release

### Scales cleanly

- Allow-list exact query params
- Separate static and API behaviors
- Hash assets for 1-year TTL

## Pre-launch CDN checklist

@use checklist

- [x] Compression (Brotli/Gzip) enabled
- [x] HTTP/3 enabled on distribution
- [ ] Origin Access Control locks S3 bucket
- [ ] Cache hit ratio monitored in CloudWatch

## Cache at the **edge**

@use title
@background field

Every cache hit at CloudFront saves origin compute, database load, and user latency.

@button Save this CloudFront guide

```caption
CloudFront is only as fast as your cache policy. Version static assets with immutable 1-year headers, allow-list only meaningful query parameters, and lock S3 behind Origin Access Control.

#aws #cloudfront #cdn #performance
```
