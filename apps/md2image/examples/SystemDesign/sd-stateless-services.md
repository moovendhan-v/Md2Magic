---
app: md2image
version: 1
title: Keep Web APIs Stateless for Effortless Scaling
sizes: carousel, slide
theme: light
accent: "#ab1253"
background: paper
font: narrow
---

# Keep Web APIs Stateless for Effortless **Scaling**

@use title
@label SystemDesign

Move sessions, uploads, and caches out of local server RAM

## Copy-paste pattern

@use code
@background plain

```text
Local RAM/disk state -> breaks load balancing & deploys
Redis / Postgres / S3 -> any replica handles any request
```

## Three things to remember

@use cards

- :circle-check: Instant scale: Spin 2 to 20 containers seamlessly
- :layers: Safe restarts: Killing any pod loses zero user data
- :gauge: Keep temp local: Only ephemeral scratch inside /tmp

## Before you ship

@use checklist
@background plain

- [x] Instant scale checked
- [ ] Safe restarts checked
- [ ] Keep temp local checked

## Save this **SystemDesign** note

@use title
@background field

Move sessions, uploads, and caches out of local server RAM

@button Bookmark for later

```caption
Any server instance should be able to answer any user request identically.

Move sessions, uploads, and caches out of local server RAM

#statelessarchitecture #scaling
```
