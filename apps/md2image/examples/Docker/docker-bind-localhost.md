---
app: md2image
version: 1
title: Bind Dev Ports to 127.0.0.1, Not 0.0.0.0
sizes: story, instagram
theme: dark
accent: "#e34561"
background: gradient
font: bold
---

# Bind Dev Ports to 127.0.0.1, Not **0.0.0.0**

@use title
@label Docker

Stop exposing local databases to coffee-shop Wi-Fi

## Step by step

@use steps
@background plain

1. UFW gotcha: Docker iptables can bypass UFW rules
2. Local only: Still works identically at localhost:5432
3. Zero risk: Safe on public networks and coworking spaces

## At a glance

@use code

```diff
--p 5432:5432
+-p 127.0.0.1:5432:5432
```

## Quick check

@use checklist
@background plain

- [x] UFW gotcha checked
- [ ] Local only checked
- [ ] Zero risk checked

## Keep it **simple**

@use punch

```caption
Prefix published dev ports with 127.0.0.1 so Docker never bypasses host firewalls publicly.

Stop exposing local databases to coffee-shop Wi-Fi

#docker127001 #ufwbypass #security
```
