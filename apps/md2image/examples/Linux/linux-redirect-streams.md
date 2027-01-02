---
app: md2image
version: 1
title: Master stdout (1), stderr (2), and 2>&1
sizes: square, linkedin
theme: dark
accent: "#c7d93a"
background: grid
font: mono
---

# Master stdout (1), stderr (2), and **2>&1**

@use title
@label Linux

Capture errors separately or silence noisy output cleanly

## Step by step

@use steps
@background plain

1. Order matters: > file must come BEFORE 2>&1
2. Tee trick: cmd | tee out.log prints AND saves
3. Fail loud: Never silence errors inside CI scripts

## At a glance

@use code

```text
cmd > out.log          -> stdout only
cmd 2> err.log         -> stderr only
cmd > all.log 2>&1     -> merge both cleanly
cmd >/dev/null 2>&1    -> silence completely
```

## Quick check

@use checklist
@background plain

- [x] Order matters checked
- [ ] Tee trick checked
- [ ] Fail loud checked

## Keep it **simple**

@use punch

```caption
Understand file descriptors 0/1/2 so cron jobs and CI pipelines never swallow failures.

Capture errors separately or silence noisy output cleanly

#stdoutstderr #21 #bashredirect
```
