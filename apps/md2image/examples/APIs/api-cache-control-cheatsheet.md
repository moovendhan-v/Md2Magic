---
app: md2image
version: 1
title: HTTP Cache-Control Directives Cheat Sheet
sizes: carousel, slide
theme: light
accent: "#257da2"
background: dots
font: clean
---

# HTTP Cache-Control Directives Cheat **Sheet**

@use title
@label APIs

Stop caching private user JSON on shared CDNs

## Copy-paste pattern

@use code
@background plain

```text
User JSON:     private, no-store
Public asset:  public, max-age=31536000, immutable
Shared API:    public, s-maxage=60, stale-while-revalidate=30
```

## Three things to remember

@use cards

- :refresh-cw: Safety first: Never cache auth responses at CDN
- :eye: SWR speed: Serve cached copy while refreshing async
- :tag: Set Vary: Include Origin / Authorization / Encoding

## Before you ship

@use checklist
@background plain

- [x] Safety first checked
- [ ] SWR speed checked
- [ ] Set Vary checked

## Save this **APIs** note

@use title
@background field

Stop caching private user JSON on shared CDNs

@button Bookmark for later

```caption
Memorize private, public, no-store, max-age, s-maxage, and stale-while-revalidate.

Stop caching private user JSON on shared CDNs

#cachecontrol #smaxage #nostore #http
```
