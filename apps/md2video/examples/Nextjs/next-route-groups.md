---
app: md2video
version: 1
title: Organize Layouts with Route Groups
format: square
theme: dark
accent: "#51dd40"
transition: slide
voice: am_michael
music: none
---

# Organize Layouts with Route Groups

@use title

Give marketing, docs, and dashboard separate shells cleanly

@say Wrap folder names in parentheses like (marketing) to share layouts without changing the URL.

## Practical example

@use code

```text
app/
  (marketing)/layout.tsx
  (dashboard)/layout.tsx
```

@say Give marketing, docs, and dashboard separate shells cleanly

## Step by step

@use steps

1. Clean URLs: Baseline current behavior first.
2. Separate CSS: Make the smallest safe change.
3. Fast nav: Monitor after rollout.

@say Start by checking clean urls.
@say Apply separate css carefully.
@say Finish with fast nav and watch metrics.

## Remember this

@use cards

- :tag: Clean URLs: Parentheses never appear in browser path
- :database: Separate CSS: Keep heavy app chrome off landing page
- :server: Fast nav: Shared layout stays mounted across siblings

@say Clean URLs, Parentheses never appear in browser path
@say Separate CSS, Keep heavy app chrome off landing page
@say Fast nav, Shared layout stays mounted across siblings
