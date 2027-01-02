---
app: md2image
version: 1
title: Write API Changelogs Developers Actually Read
sizes: carousel, slide
theme: light
accent: "#14bd70"
background: gradient
font: narrow
---

# Write API Changelogs Developers Actually **Read**

@use title
@label APIs

Lead with breaking impacts, dates, and copy-paste fixes

## Copy-paste pattern

@use code
@background plain

```text
Added:      new endpoint / optional field
Deprecated: sunset date + replacement link
Removed:    exact migration diff for callers
```

## Three things to remember

@use cards

- :server: Predictable URL: Keep /changelog public and RSS-enabled
- :network: Email owners: Notify affected API keys before removal
- :save: Code examples: Show old vs new request side by side

## Before you ship

@use checklist
@background plain

- [x] Predictable URL checked
- [ ] Email owners checked
- [ ] Code examples checked

## Save this **APIs** note

@use title
@background field

Lead with breaking impacts, dates, and copy-paste fixes

@button Bookmark for later

```caption
Organize release notes cleanly into Added, Changed, Deprecated, and Removed sections.

Lead with breaking impacts, dates, and copy-paste fixes

#apichangelog #developerexperience
```
