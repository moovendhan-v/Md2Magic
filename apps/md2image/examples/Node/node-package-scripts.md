---
app: md2image
version: 1
title: Clean package.json Script Conventions
sizes: github, blog
theme: light
accent: "#ac1b2b"
background: dots
font: narrow
---

# Clean package.json Script **Conventions**

@use title
@label Node

Make any repo runnable in 10 seconds with standard names

## Key takeaways

@use cards
@background plain

- :refresh-cw: Zero guesswork: New teammates know every script
- :eye: CI parity: GitHub Actions runs exact same npm scripts
- :tag: Check engines: Pin Node version right alongside scripts

## Quick reference

@use code

```json
{
  "dev": "vite", "build": "vite build",
  "typecheck": "tsc --noEmit", "test": "node --test"
}
```

## Action checklist

@use checklist
@background plain

- [x] Zero guesswork checked
- [ ] CI parity checked
- [ ] Check engines checked

## Save this **Node** note

@use title
@background field

Make any repo runnable in 10 seconds with standard names

@button Bookmark for later

```caption
Stick to predictable dev, build, test, lint, and typecheck commands across projects.

Make any repo runnable in 10 seconds with standard names

#packagejsonscripts #dx #node
```
