---
app: md2video
version: 1
title: Reclaim Disk Space with Docker Prune
format: wide
theme: dark
accent: "#5ac0d8"
transition: sheet
voice: am_michael
music: none
---

# Reclaim Disk Space with Docker Prune

@use title

Clean dangling images and build cache safely

@say Remove unused containers, networks, and build cache without accidentally deleting live volumes.

## Key points to watch

@use cards

- :gauge: Check first: docker system df shows real usage
- :clock: Protect volumes: Avoid --volumes unless sure
- :refresh-cw: Keep recent cache: Filter by age to stay fast

@say Check first, docker system df shows real usage
@say Protect volumes, Avoid --volumes unless sure
@say Keep recent cache, Filter by age to stay fast

## Practical example

@use terminal

```console
$ docker system df
$ docker builder prune --filter until=168h
```

@say Clean dangling images and build cache safely

## Rollout checklist

@use checklist

- [x] Check first verified in staging
- [ ] Protect volumes verified in staging
- [ ] Keep recent cache verified in staging

@say Confirm check first and protect volumes before shipping.
