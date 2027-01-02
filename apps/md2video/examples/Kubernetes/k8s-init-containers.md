---
app: md2video
version: 1
title: Kubernetes Init Containers
format: wide
theme: light
accent: "#b9185e"
transition: dip
voice: bm_george
music: none
---

# Kubernetes Init Containers

@use title

Run migrations or wait for dependencies before boot

@say Use init containers to block main app startup until config files or databases are ready.

## Key points to watch

@use cards

- :file-text: Runs once: Executes strictly in order before app
- :activity: Clean image: Keep diagnostic tools out of app image
- :check: Failure retries: Pod waits until init exits 0

@say Runs once, Executes strictly in order before app
@say Clean image, Keep diagnostic tools out of app image
@say Failure retries, Pod waits until init exits 0

## Practical example

@use code

```yaml
initContainers:
  - name: wait-db
    image: busybox:1.36
    command: ["sh", "-c", "until nc -z db 5432; do sleep 2; done"]
```

@say Run migrations or wait for dependencies before boot

## Rollout checklist

@use checklist

- [x] Runs once verified in staging
- [ ] Clean image verified in staging
- [ ] Failure retries verified in staging

@say Confirm runs once and clean image before shipping.
