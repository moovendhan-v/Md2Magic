---
app: md2image
version: 1
title: Stop Deploying the :latest Docker Tag
sizes: square, linkedin
theme: light
accent: "#b08217"
background: dots
font: narrow
---

# Stop Deploying the :latest Docker **Tag**

@use title
@label Docker

Use immutable commit SHAs or exact SemVer tags in prod

## Step by step

@use steps
@background plain

1. Reproducible: Every node pulls identical image
2. Safe rollback: Revert directly to prior known SHA
3. Keep latest dev: Fine strictly for quick local demos

## At a glance

@use code

```text
Bad:  api:latest
Good: api:v2.4.1  or  api:sha-9f2a1c4
```

## Quick check

@use checklist
@background plain

- [x] Reproducible checked
- [ ] Safe rollback checked
- [ ] Keep latest dev checked

## Keep it **simple**

@use punch

```caption
Mutable :latest tags hide what is running and make rollbacks impossible to trust.

Use immutable commit SHAs or exact SemVer tags in prod

#dockerlatesttag #immutabletag #ci
```
