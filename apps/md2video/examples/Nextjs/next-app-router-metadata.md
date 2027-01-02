---
app: md2video
version: 1
title: Dynamic SEO Metadata with generateMetadata
format: wide
theme: dark
accent: "#b9d651"
transition: wipe
voice: am_michael
music: none
---

# Dynamic SEO Metadata with generateMetadata

@use title

Generate unique titles, canonicals, and OG images per page

@say Export generateMetadata from dynamic App Router routes so search engines and previews stay crisp.

## Key points to watch

@use cards

- :refresh-cw: Zero duplicate tags: Every page gets exact title + desc
- :eye: Social previews: Pair with opengraph-image.tsx
- :tag: Canonical lock: Prevent query-param duplicate indexing

@say Zero duplicate tags, Every page gets exact title + desc
@say Social previews, Pair with opengraph-image.tsx
@say Canonical lock, Prevent query-param duplicate indexing

## Practical example

@use code

```ts
export async function generateMetadata({ params }) {
  const post = await getPost(params.slug);
  return { title: post.title, alternates: { canonical: `/posts/${post.slug}` } };
}
```

@say Generate unique titles, canonicals, and OG images per page

## Rollout checklist

@use checklist

- [x] Zero duplicate tags verified in staging
- [ ] Social previews verified in staging
- [ ] Canonical lock verified in staging

@say Confirm zero duplicate tags and social previews before shipping.
