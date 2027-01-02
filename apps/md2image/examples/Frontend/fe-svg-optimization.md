---
app: md2image
version: 1
title: Ship Tiny Crisp Logos & Icons with SVG
sizes: linkedin, carousel
theme: light
accent: "#2abb5a"
background: corner
font: clean
---

# Ship Tiny Crisp Logos & Icons with **SVG**

@use title
@label Frontend

Use vector SVG for UI icons and WebP/AVIF for photos

## Copy-paste pattern

@use code
@background plain

```text
Icons & logos -> SVG (sharp, tiny, styleable)
Screenshots   -> WebP / AVIF (small bytes)
Avoid: 2MB PNG icons or giant base64 inlined photos
```

## Three things to remember

@use cards

- :gauge: Set explicit: Always define viewBox, width, height
- :clock: Clean SVG: Run SVGO to drop redundant metadata
- :refresh-cw: Alt text: Add aria-hidden on decorative icons

## Before you ship

@use checklist
@background plain

- [x] Set explicit checked
- [ ] Clean SVG checked
- [ ] Alt text checked

## Save this **Frontend** note

@use title
@background field

Use vector SVG for UI icons and WebP/AVIF for photos

@button Bookmark for later

```caption
Keep icons crisp at every retina scale while stripping bloated editor metadata from SVGs.

Use vector SVG for UI icons and WebP/AVIF for photos

#svgvswebp #svgo #frontend
```
