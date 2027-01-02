---
app: md2image
version: 1
title: Always Test Negative Auth & Permission Cases
sizes: linkedin, x
theme: dark
accent: "#81ea3e"
background: gradient
font: mono
---

# Always Test Negative Auth & Permission **Cases**

@use title
@label Testing

Verify 401 and 403 paths just as strictly as 200 OK

## Step by step

@use steps
@background plain

1. Stops IDOR: Guarantees ownership checks stay intact
2. Table driven: One concise matrix covers all routes
3. Highest ROI: Auth bugs cost far more than UI tweaks

## At a glance

@use code

```text
For every private route test:
1. No token       -> 401
2. Wrong org user -> 403 / 404
3. Read-only key  -> 403 on write
4. Valid owner    -> 200
```

## Quick check

@use checklist
@background plain

- [x] Stops IDOR checked
- [ ] Table driven checked
- [ ] Highest ROI checked

## Keep it **simple**

@use punch

```caption
Assert unauthenticated callers get 401 and cross-tenant users get 403 or 404 on every private route.

Verify 401 and 403 paths just as strictly as 200 OK

#negativeauthtest #401403 #idor
```
