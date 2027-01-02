---
app: md2image
version: 1
title: Write One Reusable getErrorMessage Helper
sizes: carousel, blog
theme: light
accent: "#1ab798"
background: gradient
font: clean
---

# Write One Reusable getErrorMessage **Helper**

@use title
@label TypeScript

Stop repeating err instanceof Error in every catch block

## Copy-paste pattern

@use code
@background plain

```ts
export const getErrorMessage = (err: unknown) =>
  err instanceof Error ? err.message : String(err);
```

## Three things to remember

@use cards

- :server: Safe catches: Handles thrown strings, nulls, and Errors
- :network: Keep clean: Never type catch (err: any)
- :save: Preserve stack: Log original err object on server

## Before you ship

@use checklist
@background plain

- [x] Safe catches checked
- [ ] Keep clean checked
- [ ] Preserve stack checked

## Save this **TypeScript** note

@use title
@background field

Stop repeating err instanceof Error in every catch block

@button Bookmark for later

```caption
Centralize unknown error formatting once so every API route and toast stays consistent.

Stop repeating err instanceof Error in every catch block

#typescriptcatchunknown #errorhelper
```
