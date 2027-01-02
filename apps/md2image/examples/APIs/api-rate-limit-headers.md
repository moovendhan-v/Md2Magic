---
app: md2image
version: 1
title: Standard RateLimit Response Headers
sizes: square, linkedin
theme: light
accent: "#219c3b"
background: paper
font: narrow
---

# Standard RateLimit Response **Headers**

@use title
@label APIs

Help well-behaved clients slow down gracefully before 429

## Step by step

@use steps
@background plain

1. Self-throttling: Smart SDKs pause proactively
2. Clear UX: UI shows exact seconds before retry
3. Per key/tenant: Avoid blocking whole shared office IP

## At a glance

@use code

```http
HTTP/1.1 429 Too Many Requests
RateLimit-Limit: 100
RateLimit-Remaining: 0
Retry-After: 42
```

## Quick check

@use checklist
@background plain

- [x] Self-throttling checked
- [ ] Clear UX checked
- [ ] Per key/tenant checked

## Keep it **simple**

@use punch

```caption
Return remaining quota, reset time, and Retry-After on every throttled response.

Help well-behaved clients slow down gracefully before 429

#ratelimitheaders #retryafter #429
```
