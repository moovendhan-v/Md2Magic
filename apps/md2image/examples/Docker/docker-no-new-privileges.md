---
app: md2image
version: 1
title: Block Sudo Escalation Inside Containers
sizes: story, instagram
theme: light
accent: "#0fa352"
background: plain
font: clean
---

# Block Sudo Escalation Inside **Containers**

@use title
@label Docker

Pass --security-opt no-new-privileges on every prod run

## Step by step

@use steps
@background dots

1. One flag win: Zero runtime impact on normal apps
2. Blocks setuid: Stops sudo/su escalation chains
3. Defense layer: Combine with non-root + read-only

## At a glance

@use terminal

```console
$ docker run --security-opt no-new-privileges:true api
```

## Quick check

@use checklist
@background dots

- [x] One flag win checked
- [ ] Blocks setuid checked
- [ ] Defense layer checked

## Keep it **simple**

@use punch

```caption
Prevent setuid binaries inside containers from elevating privileges at runtime.

Pass --security-opt no-new-privileges on every prod run

#nonewprivileges #dockerhardening
```
