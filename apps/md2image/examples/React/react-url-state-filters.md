---
app: md2image
version: 1
title: Store Filters & Tabs in URL Search Params
sizes: linkedin, carousel
theme: dark
accent: "#d12cdd"
background: paper
font: mono
---

# Store Filters & Tabs in URL Search **Params**

@use title
@label React

Make filtered tables shareable, bookmarkable, and refresh-safe

## Copy-paste pattern

@use code
@background plain

```text
?tab=failed&sort=newest&page=2
Refresh? Back button? Share Slack link? All work!
```

## Three things to remember

@use cards

- :database: Shareable links: Teammates open exact same view
- :server: Browser history: Back button steps cleanly through filters
- :network: Parse safe: Validate URL params with defaults/Zod

## Before you ship

@use checklist
@background plain

- [x] Shareable links checked
- [ ] Browser history checked
- [ ] Parse safe checked

## Save this **React** note

@use title
@background field

Make filtered tables shareable, bookmarkable, and refresh-safe

@button Bookmark for later

```caption
Keep search, sort, tab, and page inside the URL instead of ephemeral useState.

Make filtered tables shareable, bookmarkable, and refresh-safe

#urlstate #searchparams #react
```
