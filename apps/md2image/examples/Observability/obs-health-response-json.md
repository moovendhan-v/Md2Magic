---
app: md2image
version: 1
title: Design Clean /health Endpoint JSON
sizes: carousel
theme: dark
accent: "#7ee920"
background: paper
font: bold
---

# Design Clean /health Endpoint **JSON**

@use title
@label Observability

Report component status clearly without leaking internal secrets

## Key takeaways

@use cards
@background plain

- :database: Hide details: Never expose DB hosts or env vars publicly
- :server: Return 503: Load balancers require non-200 to drain
- :network: Cache briefly: Guard deep checks against flood hits

## Quick reference

@use code

```json
{ "status": "ok", "version": "2.4.1" }
```

## Action checklist

@use checklist
@background plain

- [x] Hide details checked
- [ ] Return 503 checked
- [ ] Cache briefly checked

## Save this **Observability** note

@use title
@background field

Report component status clearly without leaking internal secrets

@button Bookmark for later

```caption
Return simple status fields and HTTP 503 when critical dependencies fail.

Report component status clearly without leaking internal secrets

#healthcheckjson #503
```
