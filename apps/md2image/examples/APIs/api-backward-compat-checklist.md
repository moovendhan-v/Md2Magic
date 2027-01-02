---
app: md2image
version: 1
title: Backward-Compatible API Release Checklist
sizes: square, linkedin
theme: dark
accent: "#bf21de"
background: corner
font: bold
---

# Backward-Compatible API Release **Checklist**

@use title
@label APIs

Ship new features without breaking a single existing app

## Step by step

@use steps
@background plain

1. Additive first: Remove only after sunset window closes
2. Log versions: Track active client versions in metrics
3. Contract tests: Verify consumer specs stay green

## At a glance

@use code

```text
[x] Existing fields keep names & types
[x] New request params are optional with defaults
[x] Old enum values still accepted safely
[x] Clients tolerate unknown extra response fields
```

## Quick check

@use checklist
@background plain

- [x] Additive first checked
- [ ] Log versions checked
- [ ] Contract tests checked

## Keep it **simple**

@use punch

```caption
Six checks before deploying any REST or GraphQL API update.

Ship new features without breaking a single existing app

#backwardcompatibleapi #checklist
```
