---
app: md2image
version: 1
title: Why Mounting docker.sock Is Host Root
sizes: square, linkedin
theme: dark
accent: "#5aafd8"
background: glow
font: bold
---

# Why Mounting docker.sock Is Host **Root**

@use title
@label Docker

Never mount /var/run/docker.sock into untrusted containers

## Step by step

@use steps
@background plain

1. CI warning: Guard PR runners running untrusted code
2. Dashboard apps: Use read-only proxy endpoints
3. Know risk: Only grant to fully trusted platform tools

## At a glance

@use code

```text
Mounting /var/run/docker.sock == granting full root on host
Use rootless DinD or restricted socket proxies instead
```

## Quick check

@use checklist
@background plain

- [x] CI warning checked
- [ ] Dashboard apps checked
- [ ] Know risk checked

## Keep it **simple**

@use punch

```caption
Full access to the Docker socket lets any container launch a privileged host-root sibling.

Never mount /var/run/docker.sock into untrusted containers

#dockersockrisk #containersecurity
```
