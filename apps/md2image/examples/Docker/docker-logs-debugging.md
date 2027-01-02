---
app: md2image
version: 1
title: Tame Noisy Containers with docker logs
sizes: linkedin, carousel
theme: light
accent: "#891f6b"
background: glow
font: clean
---

# Tame Noisy Containers with docker **logs**

@use title
@label Docker

Filter timestamps, tail lines, and time windows fast

## Copy-paste pattern

@use terminal
@background plain

```console
$ docker logs -t --since 10m --tail 100 api
```

## Three things to remember

@use cards

- :tag: Follow live: Add -f while reproducing a bug
- :database: Timestamps: -t aligns logs with proxy errors
- :server: Pipe jq: Format JSON logs cleanly in terminal

## Before you ship

@use checklist
@background plain

- [x] Follow live checked
- [ ] Timestamps checked
- [ ] Pipe jq checked

## Save this **Docker** note

@use title
@background field

Filter timestamps, tail lines, and time windows fast

@button Bookmark for later

```caption
Combine --tail, --since, and -t to grab the exact failure snippet without scrolling thousands of lines.

Filter timestamps, tail lines, and time windows fast

#dockerlogs #tailsince #debugging
```
