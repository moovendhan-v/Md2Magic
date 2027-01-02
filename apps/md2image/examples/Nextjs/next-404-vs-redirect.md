---
app: md2image
version: 1
title: When to 404, 410, or 301 Redirect
sizes: carousel, slide
theme: light
accent: "#15c679"
background: grid
font: narrow
---

# When to 404, 410, or 301 **Redirect**

@use title
@label Nextjs

Handle removed pages cleanly without hurting SEO equity

## Copy-paste pattern

@use code
@background plain

```text
Renamed URL       -> 301 permanent redirect
Deleted forever   -> 404 / 410 Gone
Never: redirect every dead URL to homepage!
```

## Three things to remember

@use cards

- :activity: Soft-404 trap: Redirecting all misses confuses Google
- :check: Check GSC: Watch Crawl Stats for broken internal links
- :circle-check: Direct hops: Avoid 301 -> 301 -> 200 redirect chains

## Before you ship

@use checklist
@background plain

- [x] Soft-404 trap checked
- [ ] Check GSC checked
- [ ] Direct hops checked

## Save this **Nextjs** note

@use title
@background field

Handle removed pages cleanly without hurting SEO equity

@button Bookmark for later

```caption
301 moved pages to closest replacement; return real 404 or 410 Gone for permanently deleted junk.

Handle removed pages cleanly without hurting SEO equity

#301vs404vs410 #seo
```
