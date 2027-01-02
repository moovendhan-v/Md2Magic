---
app: md2image
version: 1
title: Ten-Second Node API Production Boot Checklist
sizes: square, linkedin
theme: light
accent: "#153a9e"
background: plain
font: narrow
---

# Ten-Second Node API Production Boot **Checklist**

@use title
@label Node

What every backend should wire before serving traffic

## Step by step

@use steps
@background dots

1. Reusable starter: Copy into every new service
2. Zero surprises: Predictable ops behavior repo-wide
3. Fast triage: Easy for any teammate to debug

## At a glance

@use code

```text
[x] Validate env vars & secrets on boot
[x] Attach requestId + structured JSON logger
[x] Set body size cap & security headers
[x] Expose /livez + /readyz endpoints
[x] Drain cleanly on SIGTERM
```

## Quick check

@use checklist
@background dots

- [x] Reusable starter checked
- [ ] Zero surprises checked
- [ ] Fast triage checked

## Keep it **simple**

@use punch

```caption
Env check, request ID, JSON logs, body limit, timeouts, /livez, /readyz, and SIGTERM drain.

What every backend should wire before serving traffic

#nodeproductionchecklist #api
```
