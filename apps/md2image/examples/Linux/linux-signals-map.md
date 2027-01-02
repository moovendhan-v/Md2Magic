---
app: md2image
version: 1
title: Essential Linux Process Signals Cheat Sheet
sizes: linkedin, x
theme: dark
accent: "#d85aaa"
background: glow
font: bold
---

# Essential Linux Process Signals Cheat **Sheet**

@use title
@label Linux

Know SIGHUP, SIGINT, SIGTERM, and SIGKILL accurately

## Step by step

@use steps
@background plain

1. 128 + sig: Exit 137 = SIGKILL, 143 = SIGTERM
2. Never skip 15: SIGKILL risks half-written files
3. Handle cleanly: Drain sockets and close DB pools

## At a glance

@use code

```text
SIGINT  (2):  Ctrl+C interactive interrupt
SIGHUP  (1):  reload config (e.g. Nginx)
SIGTERM (15): polite stop (graceful drain)
SIGKILL (9):  instant kill (no cleanup!)
```

## Quick check

@use checklist
@background plain

- [x] 128 + sig checked
- [ ] Never skip 15 checked
- [ ] Handle cleanly checked

## Keep it **simple**

@use punch

```caption
Always give apps SIGTERM to drain gracefully before escalating to unstoppable SIGKILL.

Know SIGHUP, SIGINT, SIGTERM, and SIGKILL accurately

#linuxsignals #sigtermvssigkill
```
