---
app: md2image
version: 1
title: Load Analytics Without Hurting LCP/INP
sizes: instagram, linkedin
theme: light
accent: "#c1107b"
background: gradient
font: narrow
---

# Load Analytics Without Hurting **LCP/INP**

@use title
@label Nextjs

Use next/script afterInteractive or lazyOnload strategies

## Key takeaways

@use cards
@background plain

- :server: Protect CWV: Keeps main thread free during hydration
- :network: Respect privacy: Avoid bloated third-party ad tags
- :save: Check size: Audit third-party JS inside Network tab

## Quick reference

@use code

```tsx
<Script src="https://analytics.example.com/s.js" strategy="afterInteractive" />
```

## Action checklist

@use checklist
@background plain

- [x] Protect CWV checked
- [ ] Respect privacy checked
- [ ] Check size checked

## Save this **Nextjs** note

@use title
@background field

Use next/script afterInteractive or lazyOnload strategies

@button Bookmark for later

```caption
Keep heavy chat widgets and tracking scripts from blocking initial paint or user clicks.

Use next/script afterInteractive or lazyOnload strategies

#nextscript #afterinteractive #cwv
```
