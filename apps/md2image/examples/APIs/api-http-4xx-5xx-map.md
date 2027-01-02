---
app: md2image
version: 1
title: HTTP 4xx vs 5xx: Who Fixes the Bug?
sizes: story, instagram
theme: light
accent: "#981acb"
background: corner
font: narrow
---

# HTTP 4xx vs 5xx: Who Fixes the **Bug?**

@use title
@label APIs

Quick debugging rule for client errors vs server outages

## Step by step

@use steps
@background plain

1. Alert on 5xx: Never page on-call for user 400s
2. Retry smart: Only retry 429/502/503/504 safely
3. Never mask: Don't wrap 500s inside 200 OK JSON

## At a glance

@use code

```text
400 bad payload   | 401 login needed  | 403 denied
404 not found     | 409 conflict      | 429 rate limited
500 server bug    | 502 bad gateway   | 503 overloaded
```

## Quick check

@use checklist
@background plain

- [x] Alert on 5xx checked
- [ ] Retry smart checked
- [ ] Never mask checked

## Keep it **simple**

@use punch

```caption
4xx means the caller must change the request; 5xx means your backend needs attention.

Quick debugging rule for client errors vs server outages

#http4xx5xx #errorcodes #rest
```
