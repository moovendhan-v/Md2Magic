---
app: md2image
version: 1
title: Use docker compose up --wait in CI
sizes: carousel
theme: light
accent: "#a5440d"
background: plain
font: narrow
---

# Use docker compose up --wait in **CI**

@use title
@label Docker

Block test scripts until every healthcheck turns green

## Key takeaways

@use cards
@background dots

- :save: Zero guesswork: Starts tests the exact second DB boots
- :file-text: Fails clear: Exits non-zero if a container crashes
- :activity: Clean teardown: Always follow with docker compose down -v

## Quick reference

@use terminal

```console
$ docker compose up -d --wait --wait-timeout 60
```

## Action checklist

@use checklist
@background dots

- [x] Zero guesswork checked
- [ ] Fails clear checked
- [ ] Clean teardown checked

## Save this **Docker** note

@use title
@background field

Block test scripts until every healthcheck turns green

@button Bookmark for later

```caption
Replace flaky sleep 10 lines in CI with --wait so scripts proceed the instant services are healthy.

Block test scripts until every healthcheck turns green

#composeupwait #ci #docker
```
