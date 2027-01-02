---
app: md2video
version: 1
title: Use Semantic Landmarks Before Div Soup
format: tall
theme: light
accent: "#a51842"
transition: push
voice: bf_emma
music: none
---

# Use Semantic Landmarks Before Div Soup

@use title

Give screen readers and SEO instant page structure

@say Wrap pages in header, nav, main, article, section, and footer elements instead of nested divs.

## Why it matters

@use cards

- :clock: One H1: Keeps heading hierarchy clean and clear
- :refresh-cw: Skip link: Let keyboard users jump straight to main
- :eye: SEO clarity: Helps crawlers isolate real content

@say One H1, Keeps heading hierarchy clean and clear
@say Skip link, Let keyboard users jump straight to main
@say SEO clarity, Helps crawlers isolate real content

## Quick snippet

@use code

```html
<header>...</header>
<main><article><h1>Title</h1></article></main>
<footer>...</footer>
```

@say Wrap pages in header, nav, main, article, section, and footer elements instead of nested divs.

## The takeaway

@use words

Give screen readers and SEO instant page structure

@say Keep use semantic landmarks before div soup simple, repeatable, and verified in CI.
