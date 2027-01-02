---
app: md2image
version: 1
title: Allow-List Remote Image Hosts Securely
sizes: linkedin, carousel
theme: light
accent: "#937c15"
background: glow
font: clean
---

# Allow-List Remote Image Hosts **Securely**

@use title
@label Nextjs

Lock down images.remotePatterns in next.config

## Copy-paste pattern

@use code
@background plain

```ts
images: {
  remotePatterns: [{ protocol: "https", hostname: "cdn.example.com" }],
}
```

## Three things to remember

@use cards

- :tag: Prevents abuse: Stops strangers resizing images on your bill
- :database: Exact paths: Narrow pathname prefix when possible
- :server: Self-host alt: Put static brand images right in /public

## Before you ship

@use checklist
@background plain

- [x] Prevents abuse checked
- [ ] Exact paths checked
- [ ] Self-host alt checked

## Save this **Nextjs** note

@use title
@background field

Lock down images.remotePatterns in next.config

@button Bookmark for later

```caption
Never enable wildcards — list exact trusted CDN hostnames so nobody abuses your image optimizer.

Lock down images.remotePatterns in next.config

#remotepatterns #nextimagesecurity
```
