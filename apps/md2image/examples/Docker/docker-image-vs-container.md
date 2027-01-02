---
app: md2image
version: 1
title: Docker Image vs Container Explained
sizes: carousel, blog
theme: dark
accent: "#dece35"
background: grid
font: mono
---

# Docker Image vs Container **Explained**

@use title
@label Docker

Think of an image as a class and a container as an instance

## Copy-paste pattern

@use code
@background plain

```text
Image:     read-only layered blueprint (Dockerfile build)
Container: running process + thin writable top layer
```

## Three things to remember

@use cards

- :eye: Share layers: Ten containers reuse identical base bytes
- :tag: Ephemeral state: Writes vanish when container is removed
- :database: Persist data: Mount named volumes for databases

## Before you ship

@use checklist
@background plain

- [x] Share layers checked
- [ ] Ephemeral state checked
- [ ] Persist data checked

## Save this **Docker** note

@use title
@background field

Think of an image as a class and a container as an instance

@button Bookmark for later

```caption
One immutable layered blueprint can spawn dozens of isolated ephemeral containers.

Think of an image as a class and a container as an instance

#imagevscontainer #dockerbasics
```
