---
app: md2image
version: 1
title: Return 200 [] for Empty Lists, Never 404
sizes: story, instagram
theme: dark
accent: "#93c62f"
background: dots
font: bold
---

# Return 200 [] for Empty Lists, Never **404**

@use title
@label APIs

Make client list handling predictable across endpoints

## Step by step

@use steps
@background plain

1. Simpler UI: Frontend renders empty state without try/catch
2. Clear meaning: 404 means the route/ID does not exist
3. Consistent shape: Always return array wrapper

## At a glance

@use code

```json
GET /v1/orders?status=refunded

200 OK
{ "data": [], "hasMore": false }
```

## Quick check

@use checklist
@background plain

- [x] Simpler UI checked
- [ ] Clear meaning checked
- [ ] Consistent shape checked

## Keep it **simple**

@use punch

```caption
Reserve 404 for missing single resources; an empty filter query succeeded and should return [].

Make client list handling predictable across endpoints

#emptylist200vs404 #rest
```
