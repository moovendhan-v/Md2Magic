---
app: md2image
version: 1
title: Preview Unpublished Drafts Safely
sizes: github, blog
theme: dark
accent: "#c9572c"
background: dots
font: mono
---

# Preview Unpublished Drafts **Safely**

@use title
@label Nextjs

Keep draft posts hidden from public routes and sitemaps

## Key takeaways

@use cards
@background plain

- :file-text: Zero leak: Draft URLs never index accidentally
- :activity: Clean sitemap: Filter draft === true out strictly
- :check: Fast review: Editors inspect real styled page pre-launch

## Quick reference

@use code

```text
Published -> indexed, in sitemap & RSS
Draft     -> noindex, behind auth preview only
```

## Action checklist

@use checklist
@background plain

- [x] Zero leak checked
- [ ] Clean sitemap checked
- [ ] Fast review checked

## Save this **Nextjs** note

@use title
@background field

Keep draft posts hidden from public routes and sitemaps

@button Bookmark for later

```caption
Gate Draft Mode previews behind signed cookies and exclude draft flags from RSS and sitemap.xml.

Keep draft posts hidden from public routes and sitemaps

#nextjsdraftmode #noindex
```
