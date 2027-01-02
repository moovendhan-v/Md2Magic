---
app: md2image
version: 1
title: Six 12-Factor App Principles That Still Win
sizes: story, instagram
theme: dark
accent: "#de54cf"
background: glow
font: mono
---

# Six 12-Factor App Principles That Still **Win**

@use title
@label DevOps

Keep modern cloud services portable, stateless, and safe

## Step by step

@use steps
@background plain

1. Timeless wisdom: Powers Docker, K8s, and serverless
2. Easy scale: Add replicas cleanly without surprises
3. Faster debug: Predictable ops across every service

## At a glance

@use code

```text
1. Config in environment (never hardcoded)
2. Build once, promote identical artifact
3. Stateless processes (state in DB/Redis/S3)
4. Logs as JSON stream to stdout
5. Disposability (fast boot + SIGTERM drain)
6. Dev/prod parity via containers
```

## Quick check

@use checklist
@background plain

- [x] Timeless wisdom checked
- [ ] Easy scale checked
- [ ] Faster debug checked

## Keep it **simple**

@use punch

```caption
Build once, store config in env, stay stateless, log to stdout, and drain gracefully on exit.

Keep modern cloud services portable, stateless, and safe

#12factorapp #cloudnative
```
