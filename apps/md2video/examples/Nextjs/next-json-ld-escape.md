---
app: md2video
version: 1
title: Escape < Inside JSON-LD Script Tags
format: wide
theme: light
accent: "#cb1a61"
transition: dip
voice: bm_george
music: none
---

# Escape < Inside JSON-LD Script Tags

@use title

Prevent XSS when injecting structured data in React

@say Always replace < with \u003c before rendering JSON-LD via dangerouslySetInnerHTML.

## Key points to watch

@use cards

- :eye: Stops breakout: Blocks </script> inside user titles
- :tag: Rich results: Unlocks clean Google schema snippets
- :database: Reusable helper: Wrap once in a shared JsonLd component

@say Stops breakout, Blocks </script> inside user titles
@say Rich results, Unlocks clean Google schema snippets
@say Reusable helper, Wrap once in a shared JsonLd component

## Practical example

@use code

```tsx
const json = JSON.stringify(data).replace(/</g, "\\u003c");
return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
```

@say Prevent XSS when injecting structured data in React

## Rollout checklist

@use checklist

- [x] Stops breakout verified in staging
- [ ] Rich results verified in staging
- [ ] Reusable helper verified in staging

@say Confirm stops breakout and rich results before shipping.
