---
app: md2image
version: 1
title: Isolate Host UIDs with Rootless Docker
sizes: carousel, blog
theme: dark
accent: "#d4462b"
background: corner
font: bold
---

# Isolate Host UIDs with Rootless **Docker**

@use title
@label Docker

Run containers without giving the daemon host root

## Copy-paste pattern

@use code
@background plain

```text
Standard Docker: daemon runs as root
Rootless / Podman: daemon runs as unprivileged user
```

## Three things to remember

@use cards

- :network: Safer CI: Dramatically lowers container escape risk
- :save: Match UIDs: Avoid root-owned files in bind mounts
- :file-text: Modern support: Works smoothly for most dev stacks

## Before you ship

@use checklist
@background plain

- [x] Safer CI checked
- [ ] Match UIDs checked
- [ ] Modern support checked

## Save this **Docker** note

@use title
@background field

Run containers without giving the daemon host root

@button Bookmark for later

```caption
Prefer rootless Docker or Podman on shared CI hosts and developer workstations.

Run containers without giving the daemon host root

#rootlessdocker #podman #security
```
