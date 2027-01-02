---
app: md2video
version: 1
title: Debug Distroless Pods Live
format: wide
theme: light
accent: "#7bad10"
transition: sheet
voice: bf_emma
music: none
---

# Debug Distroless Pods Live

@use title

Attach a temporary shell with kubectl debug

@say Inspect minimal or distroless production pods safely using ephemeral debug containers.

## Key points to watch

@use cards

- :clock: No bloated images: Keep prod images tiny and clean
- :refresh-cw: Share PID namespace: Inspect running processes live
- :eye: Audit access: Restrict debug RBAC to on-call roles

@say No bloated images, Keep prod images tiny and clean
@say Share PID namespace, Inspect running processes live
@say Audit access, Restrict debug RBAC to on-call roles

## Practical example

@use terminal

```console
$ kubectl debug -it api-pod --image=busybox:1.36 --target=api
```

@say Attach a temporary shell with kubectl debug

## Rollout checklist

@use checklist

- [x] No bloated images verified in staging
- [ ] Share PID namespace verified in staging
- [ ] Audit access verified in staging

@say Confirm no bloated images and share pid namespace before shipping.
