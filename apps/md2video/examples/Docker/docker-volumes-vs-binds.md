---
app: md2video
version: 1
title: Docker Volumes vs Bind Mounts
format: tall
theme: dark
accent: "#d4302b"
transition: push
voice: am_michael
music: none
---

# Docker Volumes vs Bind Mounts

@use title

Persist databases cleanly while live-reloading dev code

@say Pick named volumes for database state and bind mounts for host source files during development.

## Why it matters

@use cards

- :activity: Named volume: Managed by Docker, faster on macOS
- :check: Bind mount: Instant host edit visibility in dev
- :circle-check: Read-only mount: Append :ro for configs and certs

@say Named volume, Managed by Docker, faster on macOS
@say Bind mount, Instant host edit visibility in dev
@say Read-only mount, Append ,ro for configs and certs

## Quick snippet

@use terminal

```console
$ docker volume create pgdata
$ docker run -v pgdata:/var/lib/postgresql/data postgres:16
```

@say Pick named volumes for database state and bind mounts for host source files during development.

## The takeaway

@use words

Persist databases cleanly while live-reloading dev code

@say Keep docker volumes vs bind mounts simple, repeatable, and verified in CI.
