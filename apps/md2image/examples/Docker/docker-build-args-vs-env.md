---
app: md2image
version: 1
title: ARG vs ENV in Dockerfiles Explained
sizes: linkedin, carousel
theme: dark
accent: "#55e147"
background: gradient
font: mono
---

# ARG vs ENV in Dockerfiles **Explained**

@use title
@label Docker

Know build-time variables versus runtime container env

## Copy-paste pattern

@use code
@background plain

```text
ARG: exists during build only (e.g. NODE_VERSION)
ENV: persists inside running container (e.g. PORT=3000)
Neither is safe for secret keys!
```

## Three things to remember

@use cards

- :layers: Safe secrets: Always use BuildKit --mount=type=secret
- :gauge: Pass dynamic: Override ARG with --build-arg at build
- :clock: Clear scope: ARG resets after each FROM stage

## Before you ship

@use checklist
@background plain

- [x] Safe secrets checked
- [ ] Pass dynamic checked
- [ ] Clear scope checked

## Save this **Docker** note

@use title
@background field

Know build-time variables versus runtime container env

@button Bookmark for later

```caption
Use ARG only during docker build and ENV for settings needed while the container runs.

Know build-time variables versus runtime container env

#argvsenv #dockerfile
```
