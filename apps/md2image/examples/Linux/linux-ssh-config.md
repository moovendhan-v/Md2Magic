---
app: md2image
version: 1
title: Save Typing with ~/.ssh/config Aliases
sizes: story, instagram
theme: light
accent: "#bd4c28"
background: corner
font: narrow
---

# Save Typing with ~/.ssh/config **Aliases**

@use title
@label Linux

Turn long SSH flags and key paths into one clean hostname

## Step by step

@use steps
@background plain

1. Clean jump: Add ProxyJump for private bastion hosts
2. Strict perms: chmod 600 ~/.ssh/config required
3. Keep alive: Set ServerAliveInterval 30 against drops

## At a glance

@use code

```ini
Host staging
  HostName 10.0.1.24
  User ubuntu
  IdentityFile ~/.ssh/id_ed25519
```

## Quick check

@use checklist
@background plain

- [x] Clean jump checked
- [ ] Strict perms checked
- [ ] Keep alive checked

## Keep it **simple**

@use punch

```caption
Configure host aliases, Ed25519 keys, and keepalives once inside your user SSH config.

Turn long SSH flags and key paths into one clean hostname

#sshconfig #proxyjump #ed25519
```
