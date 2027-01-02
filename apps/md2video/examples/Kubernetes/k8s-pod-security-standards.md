---
app: md2video
version: 1
title: Pod Security Standards Restricted
format: square
theme: light
accent: "#8d8a1c"
transition: cut
voice: bf_emma
music: none
---

# Pod Security Standards Restricted

@use title

Block privileged containers at namespace admission

@say Enforce Kubernetes Pod Security Admission labels to reject root and privileged pods automatically.

## Practical example

@use code

```yaml
metadata:
  labels:
    pod-security.kubernetes.io/enforce: restricted
```

@say Block privileged containers at namespace admission

## Step by step

@use steps

1. Non-root: Baseline current behavior first.
2. Drop caps: Make the smallest safe change.
3. No escalation: Monitor after rollout.

@say Start by checking non-root.
@say Apply drop caps carefully.
@say Finish with no escalation and watch metrics.

## Remember this

@use cards

- :network: Non-root: Require runAsNonRoot true
- :save: Drop caps: Drop ALL Linux capabilities
- :file-text: No escalation: Set allowPrivilegeEscalation false

@say Non-root, Require runAsNonRoot true
@say Drop caps, Drop ALL Linux capabilities
@say No escalation, Set allowPrivilegeEscalation false
