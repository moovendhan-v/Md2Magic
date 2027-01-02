---
app: md2image
version: 1
title: Keep Navigation Instant with <Link>
sizes: github, blog
theme: dark
accent: "#d7da2f"
background: paper
font: bold
---

# Keep Navigation Instant with **<Link>**

@use title
@label Nextjs

Use next/link for client transitions and automatic prefetching

## Key takeaways

@use cards
@background plain

- :database: Zero full reload: Shared layouts stay mounted
- :server: Prefetch smart: Disable prefetch={false} on 200-row lists
- :network: Safe external: rel=noopener noreferrer prevents tabnabbing

## Quick reference

@use code

```tsx
<Link href="/about">About</Link>
<a href="https://github.com/..." target="_blank" rel="noopener noreferrer">GitHub</a>
```

## Action checklist

@use checklist
@background plain

- [x] Zero full reload checked
- [ ] Prefetch smart checked
- [ ] Safe external checked

## Save this **Nextjs** note

@use title
@background field

Use next/link for client transitions and automatic prefetching

@button Bookmark for later

```caption
Never use raw <a href> for internal routes; reserve external links for target=_blank + rel=noopener.

Use next/link for client transitions and automatic prefetching

#nextjslinkprefetch #internalnav
```
