---
app: md2image
version: 1
title: Combine map + filter in One Pass with flatMap
sizes: carousel, blog
theme: dark
accent: "#a725e4"
background: paper
font: bold
---

# Combine map + filter in One Pass with **flatMap**

@use title
@label JavaScript

Skip chaining intermediate arrays on small transforms

## Copy-paste pattern

@use code
@background plain

```js
const emails = users.flatMap((u) => (u.email ? [u.email] : []));
```

## Three things to remember

@use cards

- :database: One pass: Cleaner for 1-to-many list expansion
- :server: Type friendly: Works cleanly with TypeScript inference
- :network: Keep clear: Use plain filter+map if readers prefer

## Before you ship

@use checklist
@background plain

- [x] One pass checked
- [ ] Type friendly checked
- [ ] Keep clear checked

## Save this **JavaScript** note

@use title
@background field

Skip chaining intermediate arrays on small transforms

@button Bookmark for later

```caption
Return [] to skip an item or [val] to emit one cleanly inside flatMap.

Skip chaining intermediate arrays on small transforms

#flatmap #javascriptarray
```
