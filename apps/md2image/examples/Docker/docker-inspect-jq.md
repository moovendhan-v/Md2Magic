---
app: md2image
version: 1
title: Extract Exact Container Fields with inspect
sizes: linkedin, x
theme: dark
accent: "#76e723"
background: paper
font: mono
---

# Extract Exact Container Fields with **inspect**

@use title
@label Docker

Query IPs, mounts, and health status in one command

## Step by step

@use steps
@background plain

1. Scriptable: Clean single-line output for CI checks
2. Check mounts: Verify volume paths match expectations
3. Check env: Confirm runtime config without exec

## At a glance

@use terminal

```console
$ docker inspect -f '{{.State.Health.Status}}' api
```

## Quick check

@use checklist
@background plain

- [x] Scriptable checked
- [ ] Check mounts checked
- [ ] Check env checked

## Keep it **simple**

@use punch

```caption
Use docker inspect --format Go templates instead of squinting through 200 lines of JSON.

Query IPs, mounts, and health status in one command

#dockerinspect #formattemplate #cli
```
