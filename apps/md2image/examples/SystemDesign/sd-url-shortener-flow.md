---
app: md2image
version: 1
title: How a URL Shortener Works at Scale
sizes: story, instagram
theme: dark
accent: "#236ee7"
background: paper
font: mono
---

# How a URL Shortener Works at **Scale**

@use title
@label SystemDesign

Key generation, 302 vs 301 caching, and hot-link caching

## Step by step

@use steps
@background plain

1. 301 vs 302: 302 keeps analytics accurate; 301 caches hard
2. Collision free: Pre-generate or base62 encode unique ID
3. Rate limit: Protect write endpoint from spam bots

## At a glance

@use code

```text
Write: POST /urls -> unique short code -> Postgres
Read:  GET /:code -> Redis hit -> 302 redirect (analytics)
```

## Quick check

@use checklist
@background plain

- [x] 301 vs 302 checked
- [ ] Collision free checked
- [ ] Rate limit checked

## Keep it **simple**

@use punch

```caption
Classic clean architecture breakdown from short-code generation to edge redirects.

Key generation, 302 vs 301 caching, and hot-link caching

#urlshortener #systemdesign #base62
```
