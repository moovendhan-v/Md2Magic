---
app: md2image
version: 1
title: Kubernetes Labels vs Annotations
sizes: story, instagram
theme: dark
accent: "#a0d039"
background: paper
font: bold
---

# Kubernetes Labels vs **Annotations**

@use title
@label Kubernetes

Know what goes in selectors versus non-identifying metadata

## Step by step

@use steps
@background plain

1. Keep labels short: Indexed by API server selectors
2. Selector immutable: Changing Deployment selector requires care
3. Standard prefix: Use app.kubernetes.io/* conventions

## At a glance

@use code

```text
Labels (queryable):      app=api, env=prod, tier=web
Annotations (metadata):  git-sha, owner-slack, scrape=true
```

## Quick check

@use checklist
@background plain

- [x] Keep labels short checked
- [ ] Selector immutable checked
- [ ] Standard prefix checked

## Keep it **simple**

@use punch

```caption
Use labels for selection and grouping; keep commit SHAs, URLs, and notes inside annotations.

Know what goes in selectors versus non-identifying metadata

#kuberneteslabelsvsannotations
```
