---
app: md2image
version: 1
title: Seven docker run Flags You Use Daily
sizes: instagram, linkedin
theme: light
accent: "#7515b2"
background: dots
font: clean
---

# Seven docker run Flags You Use **Daily**

@use title
@label Docker

Memorize -p, -e, -v, -d, --rm, --name, and --network

## Key takeaways

@use cards
@background plain

- :refresh-cw: Port order: -p HOST:CONTAINER always
- :eye: Bind host: Bind 127.0.0.1:3000:3000 for local safety
- :tag: Clean exit: --rm removes stopped container automatically

## Quick reference

@use terminal

```console
$ docker run -d --rm --name api -p 3000:3000 \
  --env-file .env -v $(pwd)/data:/data app:dev
```

## Action checklist

@use checklist
@background plain

- [x] Port order checked
- [ ] Bind host checked
- [ ] Clean exit checked

## Save this **Docker** note

@use title
@background field

Memorize -p, -e, -v, -d, --rm, --name, and --network

@button Bookmark for later

```caption
Keep everyday container launches clean, reproducible, and easy to tear down.

Memorize -p, -e, -v, -d, --rm, --name, and --network

#dockerrunflags #cheatsheet
```
