---
app: md2image
version: 1
title: Validate Dynamic Route Params & Search Params
sizes: instagram, linkedin
theme: dark
accent: "#4be7c3"
background: glow
font: mono
---

# Validate Dynamic Route Params & Search **Params**

@use title
@label Nextjs

Reject malformed slugs and negative page numbers early

## Key takeaways

@use cards
@background plain

- :check: Safe fallback: .catch(1) handles ?page=abc gracefully
- :circle-check: Clean 404: Validate UUID slugs before DB query
- :layers: Strict types: Downstream code gets guaranteed ints

## Quick reference

@use code

```ts
const page = z.coerce.number().int().min(1).catch(1).parse(searchParams.page);
```

## Action checklist

@use checklist
@background plain

- [x] Safe fallback checked
- [ ] Clean 404 checked
- [ ] Strict types checked

## Save this **Nextjs** note

@use title
@background field

Reject malformed slugs and negative page numbers early

@button Bookmark for later

```caption
Parse params and searchParams through Zod before querying Postgres.

Reject malformed slugs and negative page numbers early

#nextjssearchparams #zod
```
