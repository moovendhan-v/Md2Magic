---
app: md2video
version: 1
title: Use 301 Permanent Redirects When Moving URLs
format: tall
theme: dark
accent: "#3ab6ee"
transition: fade
voice: af_heart
music: none
---

# Use 301 Permanent Redirects When Moving URLs

@use title

Preserve SEO rankings when renaming documentation slugs

@say Configure permanent redirects in next.config so backlinks pass authority straight to the new path.

## Why it matters

@use cards

- :refresh-cw: 308/301 link equity: Preserves search traffic
- :eye: Avoid chains: Redirect old URL directly to final URL
- :tag: Use temporary: Reserve false for A/B or promos

@say 308/301 link equity, Preserves search traffic
@say Avoid chains, Redirect old URL directly to final URL
@say Use temporary, Reserve false for A/B or promos

## Quick snippet

@use code

```ts
redirects: async () => [
  { source: "/old-blog", destination: "/blogs", permanent: true },
],
```

@say Configure permanent redirects in next.config so backlinks pass authority straight to the new path.

## The takeaway

@use words

Preserve SEO rankings when renaming documentation slugs

@say Keep use 301 permanent redirects when moving urls simple, repeatable, and verified in CI.
