---
app: md2video
version: 1
title: Announce Retired APIs with Sunset Headers
format: tall
theme: light
accent: "#8c1c97"
transition: push
voice: bm_george
music: none
---

# Announce Retired APIs with Sunset Headers

@use title

Signal upcoming endpoint shutdowns right in HTTP responses

@say Send RFC Deprecation and Sunset headers so automated clients notice before old routes vanish.

## Why it matters

@use cards

- :check: Visible in logs: Consumers see exact shutdown date
- :circle-check: Track callers: Measure remaining traffic per client
- :layers: Link guide: Point straight to migration docs

@say Visible in logs, Consumers see exact shutdown date
@say Track callers, Measure remaining traffic per client
@say Link guide, Point straight to migration docs

## Quick snippet

@use code

```http
Deprecation: true
Sunset: Wed, 01 Jul 2027 00:00:00 GMT
Link: <https://docs.example.com/v2>; rel="successor-version"
```

@say Send RFC Deprecation and Sunset headers so automated clients notice before old routes vanish.

## The takeaway

@use words

Signal upcoming endpoint shutdowns right in HTTP responses

@say Keep announce retired apis with sunset headers simple, repeatable, and verified in CI.
