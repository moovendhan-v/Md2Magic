---
app: md2video
version: 1
title: Run Reliable Daemons with systemd
format: tall
theme: light
accent: "#a25111"
transition: push
voice: bm_george
music: none
---

# Run Reliable Daemons with systemd

@use title

Add auto-restart, resource caps, and clean journals

@say Write a minimal systemd unit file with Restart=on-failure, User=, and MemoryMax= limits.

## Why it matters

@use cards

- :check: Journal logs: Inspect anytime via journalctl -u app
- :circle-check: Drop root: Always specify dedicated unprivileged User
- :layers: Boot safe: Enable with systemctl enable --now app

@say Journal logs, Inspect anytime via journalctl -u app
@say Drop root, Always specify dedicated unprivileged User
@say Boot safe, Enable with systemctl enable --now app

## Quick snippet

@use code

```ini
[Service]
User=app
ExecStart=/usr/bin/node /opt/app/server.js
Restart=on-failure
MemoryMax=512M
```

@say Write a minimal systemd unit file with Restart=on-failure, User=, and MemoryMax= limits.

## The takeaway

@use words

Add auto-restart, resource caps, and clean journals

@say Keep run reliable daemons with systemd simple, repeatable, and verified in CI.
