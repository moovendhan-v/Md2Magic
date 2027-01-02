---
app: md2video
version: 1
title: Keep Middleware Tiny and Fast
format: square
theme: dark
accent: "#c9422c"
transition: circle
voice: af_heart
music: none
---

# Keep Middleware Tiny and Fast

@use title

Use middleware for redirects and headers, not heavy DB calls

@say Edge middleware runs on every matched request — restrict matcher paths and keep logic lightweight.

## Practical example

@use code

```ts
export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*"],
};
```

@say Use middleware for redirects and headers, not heavy DB calls

## Step by step

@use steps

1. Skip static: Baseline current behavior first.
2. Not full auth: Make the smallest safe change.
3. Fast redirects: Monitor after rollout.

@say Start by checking skip static.
@say Apply not full auth carefully.
@say Finish with fast redirects and watch metrics.

## Remember this

@use cards

- :circle-check: Skip static: Exclude _next/static and images always
- :layers: Not full auth: Re-verify permissions inside data layer
- :gauge: Fast redirects: Ideal for locale, canonical host, headers

@say Skip static, Exclude _next/static and images always
@say Not full auth, Re-verify permissions inside data layer
@say Fast redirects, Ideal for locale, canonical host, headers
