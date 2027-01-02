---
app: md2image
version: 1
title: Understand Node Heap & --max-old-space-size
sizes: square, linkedin
theme: light
accent: "#500e9a"
background: glow
font: clean
---

# Understand Node Heap & **--max-old-space-size**

@use title
@label Node

Leave OS headroom inside Docker containers to avoid OOMKills

## Step by step

@use steps
@background plain

1. Stop silent 137: Graceful GC beats sudden SIGKILL
2. Monitor RSS: Track RSS, heapUsed, and external RAM
3. Fix leaks: Raise limit only after profiling heap

## At a glance

@use code

```text
Container RAM: 512 MB
V8 heap cap:   --max-old-space-size=384
Rest:          buffers, stack, native modules
```

## Quick check

@use checklist
@background plain

- [x] Stop silent 137 checked
- [ ] Monitor RSS checked
- [ ] Fix leaks checked

## Keep it **simple**

@use punch

```caption
Never size V8 heap equal to container memory limit — leave 25-30% for buffers and native libs.

Leave OS headroom inside Docker containers to avoid OOMKills

#maxoldspacesize #nodedockeroom
```
