---
app: md2image
version: 1
title: Keep Admin & API Routes Out of Google
sizes: linkedin, x
theme: dark
accent: "#31c6d8"
background: paper
font: mono
---

# Keep Admin & API Routes Out of **Google**

@use title
@label Nextjs

Block private app screens in robots.ts AND enforce real auth

## Step by step

@use steps
@background plain

1. Clean index: Keeps search results focused on public pages
2. Noindex shares: Send X-Robots-Tag: noindex on private links
3. Real auth: Protect /admin with session checks always

## At a glance

@use code

```text
Allow: /
Disallow: /admin
Disallow: /api/
(Never rely on robots.txt as security!)
```

## Quick check

@use checklist
@background plain

- [x] Clean index checked
- [ ] Noindex shares checked
- [ ] Real auth checked

## Keep it **simple**

@use punch

```caption
robots.txt tells polite crawlers to skip URLs — always pair with real authentication middleware.

Block private app screens in robots.ts AND enforce real auth

#robotsts #xrobotstag #seo
```
