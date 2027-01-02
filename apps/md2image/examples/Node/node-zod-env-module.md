---
app: md2image
version: 1
title: One Typed env.ts Module for Whole Backend
sizes: instagram, linkedin
theme: dark
accent: "#673fd5"
background: grid
font: mono
---

# One Typed env.ts Module for Whole **Backend**

@use title
@label Node

Ban scattered process.env accesses across business files

## Key takeaways

@use cards
@background plain

- :eye: Autocomplete: Full typing on env.PORT everywhere
- :tag: No typos: Misspelled var crashes immediately at boot
- :database: Easy testing: Override cleanly in test setup

## Quick reference

@use code

```ts
export const env = z.object({
  PORT: z.coerce.number().default(3000),
  DATABASE_URL: z.string().url(),
}).parse(process.env);
```

## Action checklist

@use checklist
@background plain

- [x] Autocomplete checked
- [ ] No typos checked
- [ ] Easy testing checked

## Save this **Node** note

@use title
@background field

Ban scattered process.env accesses across business files

@button Bookmark for later

```caption
Validate all environment variables once at import time and export typed constants.

Ban scattered process.env accesses across business files

#typedenvts #zod #nodejs
```
