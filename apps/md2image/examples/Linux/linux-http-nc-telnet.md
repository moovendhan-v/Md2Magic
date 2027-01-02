---
app: md2image
version: 1
title: Test TCP Port Reachability Fast with nc
sizes: linkedin, x
theme: light
accent: "#1fb31e"
background: gradient
font: clean
---

# Test TCP Port Reachability Fast with **nc**

@use title
@label Linux

Confirm firewalls and security groups before blaming app code

## Step by step

@use steps
@background plain

1. Fast isolate: Distinguishes network drop from SQL error
2. Short timeout: -w 3 avoids hanging on silent drops
3. No install: Built into most debug containers

## At a glance

@use terminal

```console
$ nc -zv -w 3 db.internal 5432
```

## Quick check

@use checklist
@background plain

- [x] Fast isolate checked
- [ ] Short timeout checked
- [ ] No install checked

## Keep it **simple**

@use punch

```caption
Check raw TCP connectivity on port 5432 or 6379 in one second using netcat.

Confirm firewalls and security groups before blaming app code

#nczv #tcpfirewallcheck #linux
```
