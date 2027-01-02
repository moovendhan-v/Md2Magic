---
app: md2image
version: 1
title: Keep Canonical URLs Consistent Across Pages
sizes: carousel
theme: dark
accent: "#8e2aea"
background: grid
font: bold
---

# Keep Canonical URLs Consistent Across **Pages**

@use title
@label Nextjs

Stop duplicate indexing from trailing slashes or www splits

## Key takeaways

@use cards
@background plain

- :eye: Cleaner authority: Consolidates backlinks on one URL
- :tag: Verify live: Check curl -sI headers and canonical tag
- :database: Check sitemap: Every loc must match its canonical

## Quick reference

@use code

```text
Pick ONE everywhere:
https://example.com/about  (no mismatch with /about/)
301 redirect http & alternate host directly
```

## Action checklist

@use checklist
@background plain

- [x] Cleaner authority checked
- [ ] Verify live checked
- [ ] Check sitemap checked

## Save this **Nextjs** note

@use title
@background field

Stop duplicate indexing from trailing slashes or www splits

@button Bookmark for later

```caption
Align metadataBase, canonical tags, sitemap.xml, and redirect rules to one single host format.

Stop duplicate indexing from trailing slashes or www splits

#canonicalurl #trailingslash #seo
```
