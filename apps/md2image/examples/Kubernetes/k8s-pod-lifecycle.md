---
app: md2image
version: 1
title: Kubernetes Pod Phases & Exit Codes
sizes: linkedin, x
theme: light
accent: "#b65a11"
background: dots
font: clean
---

# Kubernetes Pod Phases & Exit **Codes**

@use title
@label Kubernetes

Decode Pending, Running, Succeeded, and exit codes fast

## Step by step

@use steps
@background plain

1. Init first: Init containers finish before app boots
2. ContainerCreating: Pulling image or mounting volume
3. Evicted: Node ran low on disk or memory

## At a glance

@use code

```text
Exit 0:   Clean completion
Exit 1:   App error
Exit 137: SIGKILL / OOMKilled
Exit 143: SIGTERM graceful stop
```

## Quick check

@use checklist
@background plain

- [x] Init first checked
- [ ] ContainerCreating checked
- [ ] Evicted checked

## Keep it **simple**

@use punch

```caption
Memorize the exact lifecycle phases and common exit codes to speed incident triage.

Decode Pending, Running, Succeeded, and exit codes fast

#kubernetesexitcodes #137 #143 #podphases
```
