---
app: md2image
version: 1
title: Vertical vs Horizontal Scaling Trade-Offs
sizes: github, blog
theme: dark
accent: "#58b6da"
background: glow
font: mono
---

# Vertical vs Horizontal Scaling **Trade-Offs**

@use title
@label SystemDesign

Know when a bigger machine beats ten tiny servers

## Key takeaways

@use cards
@background plain

- :check: Stateless key: Store sessions/files outside app pods
- :circle-check: Best combo: Sensible medium box + auto-scaled replicas
- :layers: DB reality: Vertical takes Postgres surprisingly far

## Quick reference

@use code

```text
Vertical (scale up):   bigger CPU/RAM, simple, single point
Horizontal (scale out): more replicas, HA, needs statelessness
```

## Action checklist

@use checklist
@background plain

- [x] Stateless key checked
- [ ] Best combo checked
- [ ] DB reality checked

## Save this **SystemDesign** note

@use title
@background field

Know when a bigger machine beats ten tiny servers

@button Bookmark for later

```caption
Scale up simply first; scale horizontally when you need high availability or hit single-box limits.

Know when a bigger machine beats ten tiny servers

#verticalvshorizontalscaling
```
