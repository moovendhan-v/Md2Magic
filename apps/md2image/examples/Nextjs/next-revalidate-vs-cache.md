---
app: md2image
version: 1
title: Time-Based vs On-Demand Revalidation
sizes: github, blog
theme: light
accent: "#1858cd"
background: corner
font: clean
---

# Time-Based vs On-Demand **Revalidation**

@use title
@label Nextjs

Keep static pages fresh immediately on publish events

## Key takeaways

@use cards
@background plain

- :gauge: Best combo: Fast CDN hits + immediate updates
- :clock: Secure hook: Protect revalidation API route with HMAC
- :refresh-cw: Scoped tags: Bust only changed posts, not whole site

## Quick reference

@use code

```text
Time-based:  revalidate = 3600 (simple, slight lag)
On-demand:   revalidateTag("posts") (instant on edit)
```

## Action checklist

@use checklist
@background plain

- [x] Best combo checked
- [ ] Secure hook checked
- [ ] Scoped tags checked

## Save this **Nextjs** note

@use title
@background field

Keep static pages fresh immediately on publish events

@button Bookmark for later

```caption
Pair conservative hourly ISR timers with instant webhook-triggered revalidateTag calls.

Keep static pages fresh immediately on publish events

#revalidatetagvsrevalidate #isr
```
