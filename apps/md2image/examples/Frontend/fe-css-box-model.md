---
app: md2image
version: 1
title: border-box Makes CSS Sizing Predictable
sizes: carousel, slide
theme: dark
accent: "#a1ef43"
background: glow
font: mono
---

# border-box Makes CSS Sizing **Predictable**

@use title
@label Frontend

Apply box-sizing: border-box globally at the top of CSS

## Copy-paste pattern

@use code
@background plain

```css
*, *::before, *::after { box-sizing: border-box; }
```

## Three things to remember

@use cards

- :check: Zero surprise: width: 300px stays exactly 300px
- :circle-check: Universal reset: First rule in Tailwind & modern CSS
- :layers: Cleaner grids: Padding fits cleanly inside columns

## Before you ship

@use checklist
@background plain

- [x] Zero surprise checked
- [ ] Universal reset checked
- [ ] Cleaner grids checked

## Save this **Frontend** note

@use title
@background field

Apply box-sizing: border-box globally at the top of CSS

@button Bookmark for later

```caption
Stop padding and borders from unexpectedly widening cards past 100%.

Apply box-sizing: border-box globally at the top of CSS

#borderbox #cssboxmodel
```
