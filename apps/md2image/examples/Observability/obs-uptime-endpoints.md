---
app: md2image
version: 1
title: Monitor Real Paths, Not Just Static Home
sizes: carousel, slide
theme: dark
accent: "#35ded5"
background: grid
font: mono
---

# Monitor Real Paths, Not Just Static **Home**

@use title
@label Observability

Check DNS, TLS, API, and DB through shallow + deep probes

## Copy-paste pattern

@use code
@background plain

```text
Shallow /livez:  process alive (for restarts)
Deep /readyz:    DB/cache reachable (for routing)
External synth:  DNS -> TLS -> CDN -> API end-to-end
```

## Three things to remember

@use cards

- :eye: Catch silent: Catches broken CDN rules & expired certs
- :tag: Alert smart: Require 2 consecutive failures from 2 regions
- :database: Skip noise: Keep probes fast and idempotent

## Before you ship

@use checklist
@background plain

- [x] Catch silent checked
- [ ] Alert smart checked
- [ ] Skip noise checked

## Save this **Observability** note

@use title
@background field

Check DNS, TLS, API, and DB through shallow + deep probes

@button Bookmark for later

```caption
Pair an external static ping with an authenticated synthetic flow touching real logic.

Check DNS, TLS, API, and DB through shallow + deep probes

#uptimemonitoring #syntheticcheck
```
