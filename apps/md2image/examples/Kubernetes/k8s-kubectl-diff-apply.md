---
app: md2image
version: 1
title: Preview Manifest Changes with kubectl diff
sizes: linkedin, x
theme: light
accent: "#b91849"
background: gradient
font: narrow
---

# Preview Manifest Changes with kubectl **diff**

@use title
@label Kubernetes

Verify exact YAML edits before touching production clusters

## Step by step

@use steps
@background plain

1. Server validated: Checks admission webhooks and schema
2. Clean reviews: Paste diff output right into change notes
3. Catch drift: Spots live edits before overwriting

## At a glance

@use terminal

```console
$ kubectl diff -f deployment.yaml
```

## Quick check

@use checklist
@background plain

- [x] Server validated checked
- [ ] Clean reviews checked
- [ ] Catch drift checked

## Keep it **simple**

@use punch

```caption
Run kubectl diff or --dry-run=server before apply so unexpected field wipes never happen.

Verify exact YAML edits before touching production clusters

#kubectldiff #dryrunserver #kubernetes
```
