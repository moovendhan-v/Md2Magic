---
app: md2image
version: 1
title: What a Reverse Proxy Actually Does for You
sizes: linkedin, carousel
theme: dark
accent: "#ed8531"
background: plain
font: mono
---

# What a Reverse Proxy Actually Does for **You**

@use title
@label SystemDesign

Terminate TLS, compress, rate-limit, and route in one place

## Copy-paste pattern

@use code
@background dots

```text
Client -> Proxy (TLS, HTTP/2, gzip, limits, routing) -> App
```

## Three things to remember

@use cards

- :clock: Offload work: Keep Node/Python focused on business logic
- :refresh-cw: Multi-service: Route /api and /docs cleanly on one domain
- :eye: Buffer slow: Shields app threads from slow mobile clients

## Before you ship

@use checklist
@background dots

- [x] Offload work checked
- [ ] Multi-service checked
- [ ] Buffer slow checked

## Save this **SystemDesign** note

@use title
@background field

Terminate TLS, compress, rate-limit, and route in one place

@button Bookmark for later

```caption
Understand why Nginx, Envoy, Caddy, or ALB sits in front of Node/Python app servers.

Terminate TLS, compress, rate-limit, and route in one place

#reverseproxy #nginx #alb #caddy
```
