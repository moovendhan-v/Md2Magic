---
app: md2video
version: 1
title: Docker Bridge vs Host vs None
format: square
theme: light
accent: "#1c45b5"
transition: slide
voice: bm_george
music: none
---

# Docker Bridge vs Host vs None

@use title

Connect local containers securely with user-defined bridges

@say Use custom bridge networks so containers resolve each other by service name with automatic DNS.

## Practical example

@use terminal

```console
$ docker network create app-net
$ docker run --network app-net --name db postgres:16
```

@say Connect local containers securely with user-defined bridges

## Step by step

@use steps

1. Custom bridge: Baseline current behavior first.
2. Host mode: Make the smallest safe change.
3. None mode: Monitor after rollout.

@say Start by checking custom bridge.
@say Apply host mode carefully.
@say Finish with none mode and watch metrics.

## Remember this

@use cards

- :file-text: Custom bridge: Built-in DNS by container name
- :activity: Host mode: Skips isolation — use sparingly
- :check: None mode: Offline sandbox for untrusted jobs

@say Custom bridge, Built-in DNS by container name
@say Host mode, Skips isolation — use sparingly
@say None mode, Offline sandbox for untrusted jobs
