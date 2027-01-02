---
app: md2image
version: 1
title: Deploy Next.js at the Edge on Cloudflare
sizes: carousel, blog
theme: light
accent: "#9f1d97"
background: paper
font: narrow
---

# Deploy Next.js at the Edge on **Cloudflare**

@use title
@label Nextjs

Keep bundles lean and use edge-compatible runtime APIs

## Copy-paste pattern

@use code
@background plain

```text
Check before deploy:
- Static assets cached cleanly on CDN
- Avoid local filesystem writes at runtime
- Use KV / R2 / D1 for persistent state
```

## Three things to remember

@use cards

- :circle-check: Global low RTT: Runs near users worldwide
- :layers: Zero cold VMs: Fast Worker startup
- :gauge: True sitemap dates: Fetch full git history in CI

## Before you ship

@use checklist
@background plain

- [x] Global low RTT checked
- [ ] Zero cold VMs checked
- [ ] True sitemap dates checked

## Save this **Nextjs** note

@use title
@background field

Keep bundles lean and use edge-compatible runtime APIs

@button Bookmark for later

```caption
Verify Node APIs, image optimization, and caching rules when deploying Next.js to Cloudflare Workers.

Keep bundles lean and use edge-compatible runtime APIs

#nextjscloudflareworkers #edge
```
