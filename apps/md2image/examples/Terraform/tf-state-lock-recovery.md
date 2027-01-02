---
app: md2image
version: 1
title: Safely Unlock a Stuck Terraform State Lock
sizes: linkedin, carousel
theme: light
accent: "#1836a5"
background: paper
font: clean
---

# Safely Unlock a Stuck Terraform State **Lock**

@use title
@label Terraform

Check no CI run is active before running force-unlock

## Copy-paste pattern

@use terminal
@background plain

```console
$ terraform force-unlock <LOCK_ID>
```

## Three things to remember

@use cards

- :circle-check: Verify first: Confirm zero running apply jobs exist
- :layers: Read lock info: Inspect Who and Created timestamp
- :gauge: Fix cause: Investigate why prior job died mid-run

## Before you ship

@use checklist
@background plain

- [x] Verify first checked
- [ ] Read lock info checked
- [ ] Fix cause checked

## Save this **Terraform** note

@use title
@background field

Check no CI run is active before running force-unlock

@button Bookmark for later

```caption
Verify the lock owner PID and running jobs first so force-unlock never corrupts active state.

Check no CI run is active before running force-unlock

#terraformforceunlock #statelock
```
