---
app: md2image
version: 1
title: Where to Place Rate Limiting in Your Stack
sizes: carousel, slide
theme: dark
accent: "#2bd44d"
background: corner
font: bold
---

# Where to Place Rate Limiting in Your **Stack**

@use title
@label SystemDesign

Stop abusive floods at the edge before they touch Postgres

## Copy-paste pattern

@use code
@background plain

```text
Edge WAF:    coarse IP flood blocking (cheap)
API Gateway: per-API-key usage quotas
App / Redis: route-specific limits (login, exports)
```

## Three things to remember

@use cards

- :network: Defense layers: Keep expensive DB routes protected
- :save: Clear 429: Return Retry-After + RateLimit headers
- :file-text: Allow-list: Exempt health checks and internal monitors

## Before you ship

@use checklist
@background plain

- [x] Defense layers checked
- [ ] Clear 429 checked
- [ ] Allow-list checked

## Save this **SystemDesign** note

@use title
@background field

Stop abusive floods at the edge before they touch Postgres

@button Bookmark for later

```caption
Layer coarse IP limits at WAF/CDN and precise user/key quotas in your API gateway or Redis.

Stop abusive floods at the edge before they touch Postgres

#ratelimiterplacement #waf #redis
```
