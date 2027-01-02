---
app: md2video
version: 1
title: Pre-Render Docs Fast with generateStaticParams
format: square
theme: light
accent: "#179275"
transition: circle
voice: bm_george
music: none
---

# Pre-Render Docs Fast with generateStaticParams

@use title

Ship instant CDN HTML for known blog and doc slugs

@say Enumerate static paths at build time so content pages serve straight from edge cache.

## Practical example

@use code

```ts
export async function generateStaticParams() {
  return (await getAllSlugs()).map((slug) => ({ slug }));
}
```

@say Ship instant CDN HTML for known blog and doc slugs

## Step by step

@use steps

1. Blazing TTFB: Baseline current behavior first.
2. Zero DB load: Make the smallest safe change.
3. Pair ISR: Monitor after rollout.

@say Start by checking blazing ttfb.
@say Apply zero db load carefully.
@say Finish with pair isr and watch metrics.

## Remember this

@use cards

- :network: Blazing TTFB: Zero server compute on cached hits
- :save: Zero DB load: Survives viral traffic spikes effortlessly
- :file-text: Pair ISR: Revalidate on publish hooks

@say Blazing TTFB, Zero server compute on cached hits
@say Zero DB load, Survives viral traffic spikes effortlessly
@say Pair ISR, Revalidate on publish hooks
