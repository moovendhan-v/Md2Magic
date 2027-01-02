---
app: md2video
version: 1
title: Limit Local Container CPU and Memory
format: tall
theme: light
accent: "#19ae7a"
transition: push
voice: bf_emma
music: none
---

# Limit Local Container CPU and Memory

@use title

Stop runaway test containers from freezing your laptop

@say Pass --memory and --cpus flags to docker run when testing heavy services locally.

## Why it matters

@use cards

- :database: Protect host: Prevent swap storms during load tests
- :server: Spot leaks early: OOM triggers close to prod limits
- :network: Compose parity: Set deploy.resources limits

@say Protect host, Prevent swap storms during load tests
@say Spot leaks early, OOM triggers close to prod limits
@say Compose parity, Set deploy.resources limits

## Quick snippet

@use terminal

```console
$ docker run --memory=512m --cpus=1.5 api:dev
```

@say Pass --memory and --cpus flags to docker run when testing heavy services locally.

## The takeaway

@use words

Stop runaway test containers from freezing your laptop

@say Keep limit local container cpu and memory simple, repeatable, and verified in CI.
