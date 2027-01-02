---
app: md2image
version: 1
title: Target Dev and Prod Stages from One File
sizes: carousel, slide
theme: light
accent: "#b5b922"
background: grid
font: narrow
---

# Target Dev and Prod Stages from One **File**

@use title
@label Docker

Use --target to share one clean Dockerfile across stages

## Copy-paste pattern

@use terminal
@background plain

```console
$ docker build --target dev -t api:dev .
$ docker build --target runtime -t api:prod .
```

## Three things to remember

@use cards

- :activity: Single source: One Dockerfile avoids dev/prod drift
- :check: Lean prod: Dev tools stay strictly inside dev target
- :circle-check: Compose native: Set build.target in compose.yaml

## Before you ship

@use checklist
@background plain

- [x] Single source checked
- [ ] Lean prod checked
- [ ] Compose native checked

## Save this **Docker** note

@use title
@background field

Use --target to share one clean Dockerfile across stages

@button Bookmark for later

```caption
Define base, dev, build, and runtime targets so local and CI stay closely aligned.

Use --target to share one clean Dockerfile across stages

#dockertarget #multistage
```
