---
app: md2video
version: 1
title: Ship Dynamic sitemap.ts and robots.ts
format: square
theme: light
accent: "#1870cd"
transition: circle
voice: bf_emma
music: none
---

# Ship Dynamic sitemap.ts and robots.ts

@use title

Keep search engine crawlers synced automatically

@say Generate XML sitemaps and robots.txt directly from App Router route handlers with true dates.

## Practical example

@use code

```ts
export default function robots() {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/api/"] }, sitemap: "https://example.com/sitemap.xml" };
}
```

@say Keep search engine crawlers synced automatically

## Step by step

@use steps

1. Always fresh: Baseline current behavior first.
2. Disallow private: Make the smallest safe change.
3. Submit once: Monitor after rollout.

@say Start by checking always fresh.
@say Apply disallow private carefully.
@say Finish with submit once and watch metrics.

## Remember this

@use cards

- :eye: Always fresh: Reads live routes and publish dates
- :tag: Disallow private: Block /admin and /api/ endpoints
- :database: Submit once: Register URL in Google Search Console

@say Always fresh, Reads live routes and publish dates
@say Disallow private, Block /admin and /api/ endpoints
@say Submit once, Register URL in Google Search Console
