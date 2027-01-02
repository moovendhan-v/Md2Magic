---
app: md2image
version: 1
title: Consistent Page Titles with title.template
sizes: carousel, blog
theme: dark
accent: "#5ae31c"
background: corner
font: bold
---

# Consistent Page Titles with **title.template**

@use title
@label Nextjs

Never repeat your brand name by hand on every route

## Copy-paste pattern

@use code
@background plain

```ts
title: {
  default: "Moovendhan V · Cloud Engineer",
  template: "%s · Moovendhan V",
}
```

## Three things to remember

@use cards

- :network: Zero drift: One edit updates every route title
- :save: Use absolute: Escape template cleanly on custom SEO pages
- :file-text: Keep short: Aim under 60 chars so Google never truncates

## Before you ship

@use checklist
@background plain

- [x] Zero drift checked
- [ ] Use absolute checked
- [ ] Keep short checked

## Save this **Nextjs** note

@use title
@background field

Never repeat your brand name by hand on every route

@button Bookmark for later

```caption
Set title.template once in root layout so subpages stay DRY and cleanly branded.

Never repeat your brand name by hand on every route

#nextjstitletemplate #seo
```
