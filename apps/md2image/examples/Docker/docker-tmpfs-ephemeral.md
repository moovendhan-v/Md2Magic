---
app: md2image
version: 1
title: Mount Sensitive Runtime Files in tmpfs
sizes: carousel, slide
theme: dark
accent: "#7d31ed"
background: plain
font: mono
---

# Mount Sensitive Runtime Files in **tmpfs**

@use title
@label Docker

Keep short-lived certs and scratch caches in RAM only

## Copy-paste pattern

@use terminal
@background dots

```console
$ docker run --read-only --tmpfs /tmp:size=64m,noexec api
```

## Three things to remember

@use cards

- :clock: Never persisted: Vanishes instantly on container stop
- :refresh-cw: Add noexec: Blocks running dropped scripts in /tmp
- :eye: Bound size: Prevent RAM exhaustion under heavy load

## Before you ship

@use checklist
@background dots

- [x] Never persisted checked
- [ ] Add noexec checked
- [ ] Bound size checked

## Save this **Docker** note

@use title
@background field

Keep short-lived certs and scratch caches in RAM only

@button Bookmark for later

```caption
Use --tmpfs so temporary tokens never hit container writable disk layers.

Keep short-lived certs and scratch caches in RAM only

#dockertmpfs #noexec #hardening
```
