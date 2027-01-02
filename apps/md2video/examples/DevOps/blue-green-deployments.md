---
app: md2video
version: 1
title: Blue-green deployments made simple
format: wide
theme: light
accent: "#15803d"
transition: slide
voice: am_michael
music: none
---

# Blue-green deployments made simple

@use title

Test the new version on real infrastructure before flipping traffic

@say In-place deploys mix old and new versions during rollout. Blue-green keeps two identical stacks so you cut over — or roll back — in seconds.

## Flip traffic cleanly

@use diagram

```md2arch
diagram architecture
direction right

lb "Load Balancer" [icon: aws-elb]
blue "Blue (v1 Live)" [icon: server]
green "Green (v2 Tested)" [icon: server]

1. lb -> blue : 100% live users
2. lb --> green : Smoke test passed, switch
```

@say Users continue hitting the stable blue environment while green deploys and warms up.
@step 1: Run smoke tests and synthetic checks directly against green.
@step 2: Once green passes, shift load balancer traffic over and keep blue warm as an instant fallback.

## Blue-green vs rolling

@use versus

### Rolling update

- Lower extra compute cost
- Old and new run side by side
- Slower rollback under errors

### Blue-green

- Instant traffic cutover
- Clean full rollback path
- Needs double capacity briefly

@say Blue-green shines when fast, low-risk rollbacks matter more than temporary compute cost.

## Cutover checklist

@use checklist

- [x] Database migrations stay backward-compatible
- [x] Green passes health and smoke checks
- [ ] Watch error rate and p95 latency after switch
- [ ] Tear down old blue only after bake window

@say Remember that instant rollback works only when the database schema still supports the previous version.
