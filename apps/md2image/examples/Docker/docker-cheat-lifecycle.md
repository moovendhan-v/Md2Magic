---
app: md2image
version: 1
title: Docker Container Lifecycle Commands
sizes: linkedin, x
theme: dark
accent: "#49d476"
background: plain
font: bold
---

# Docker Container Lifecycle **Commands**

@use title
@label Docker

Run, inspect, stop, and remove containers confidently

## Step by step

@use steps
@background dots

1. Always --rm: Auto-clean one-off CLI containers
2. Name them: Pass --name api-dev for easy logs/exec
3. Detach clean: Run servers with -d and tail with logs -f

## At a glance

@use code

```text
run -> running -> stop (SIGTERM) -> stopped -> rm
kill (SIGKILL) skips graceful shutdown!
```

## Quick check

@use checklist
@background dots

- [x] Always --rm checked
- [ ] Name them checked
- [ ] Detach clean checked

## Keep it **simple**

@use punch

```caption
One scannable visual map of docker create, run, start, stop, kill, logs, exec, and rm.

Run, inspect, stop, and remove containers confidently

#dockerlifecycle #clicheatsheet
```
