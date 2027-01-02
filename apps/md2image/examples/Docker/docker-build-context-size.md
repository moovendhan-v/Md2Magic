---
app: md2image
version: 1
title: Spot Why docker build Takes Forever
sizes: linkedin, carousel
theme: dark
accent: "#1bda98"
background: dots
font: bold
---

# Spot Why docker build Takes **Forever**

@use title
@label Docker

Shrink bloated build contexts with .dockerignore

## Copy-paste pattern

@use code
@background plain

```text
Sending build context to Docker daemon: 1.8 GB  <- BAD!
Add node_modules, .git, dist, backups to .dockerignore
```

## Three things to remember

@use cards

- :file-text: First check: Watch context upload size on line 1
- :activity: Huge speedup: Drops context from GBs to KBs
- :check: No secrets: Stops .env files ever entering daemon

## Before you ship

@use checklist
@background plain

- [x] First check checked
- [ ] Huge speedup checked
- [ ] No secrets checked

## Save this **Docker** note

@use title
@background field

Shrink bloated build contexts with .dockerignore

@button Bookmark for later

```caption
Docker sends the entire build folder to the daemon before step 1 — keep gigabytes out.

Shrink bloated build contexts with .dockerignore

#buildcontext #dockerignore #dockerspeed
```
