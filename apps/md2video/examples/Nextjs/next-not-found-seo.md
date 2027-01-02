---
app: md2video
version: 1
title: Return Real 404s with notFound()
format: square
theme: light
accent: "#9b9e1f"
transition: cut
voice: bf_emma
music: none
---

# Return Real 404s with notFound()

@use title

Avoid soft-404 pages that hurt search engine rankings

@say Call notFound() when dynamic slugs miss in the database and style a helpful not-found.tsx page.

## Practical example

@use code

```ts
const post = await getPost(slug);
if (!post) notFound();
```

@say Avoid soft-404 pages that hurt search engine rankings

## Step by step

@use steps

1. Real HTTP 404: Baseline current behavior first.
2. Custom UX: Make the smallest safe change.
3. Zero duplicate: Monitor after rollout.

@say Start by checking real http 404.
@say Apply custom ux carefully.
@say Finish with zero duplicate and watch metrics.

## Remember this

@use cards

- :clock: Real HTTP 404: Search engines drop dead links cleanly
- :refresh-cw: Custom UX: Link back to search and popular pages
- :eye: Zero duplicate: Never redirect all misses to home

@say Real HTTP 404, Search engines drop dead links cleanly
@say Custom UX, Link back to search and popular pages
@say Zero duplicate, Never redirect all misses to home
