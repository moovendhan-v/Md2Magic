---
app: md2image
version: 1
title: SSR vs SSG vs ISR: Pick the Right Mode
sizes: story, instagram
theme: light
accent: "#721395"
background: glow
font: narrow
---

# SSR vs SSG vs ISR: Pick the Right **Mode**

@use title
@label Nextjs

Match freshness and traffic scale to each page route

## Step by step

@use steps
@background plain

1. Fastest TTFB: Static CDN serves in milliseconds
2. Mix freely: One Next.js app uses all three modes
3. Private always: Mark user pages dynamic / no-store

## At a glance

@use code

```text
SSG: build-time static (marketing, docs)
ISR: cached + background refresh (blogs, catalogs)
SSR: fresh per request (auth dashboards, carts)
```

## Quick check

@use checklist
@background plain

- [x] Fastest TTFB checked
- [ ] Mix freely checked
- [ ] Private always checked

## Keep it **simple**

@use punch

```caption
Pre-render docs statically, revalidate blogs on edit, and dynamically render private dashboards.

Match freshness and traffic scale to each page route

#ssrssgisr #nextjsrendering
```
