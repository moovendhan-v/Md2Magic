---
app: md2image
version: 1
title: Readable Hover Types with Prettify<T>
sizes: linkedin, carousel
theme: dark
accent: "#42de35"
background: grid
font: mono
---

# Readable Hover Types with **Prettify<T>**

@use title
@label TypeScript

Flatten nested intersections so IDE tooltips stay crisp

## Copy-paste pattern

@use code
@background plain

```ts
type Prettify<T> = { [K in keyof T]: T[K] } & {};
```

## Three things to remember

@use cards

- :eye: Better DX: Instant readable tooltip in VS Code
- :tag: Zero runtime: Pure compile-time display trick
- :database: Great for libs: Polish public SDK type signatures

## Before you ship

@use checklist
@background plain

- [x] Better DX checked
- [ ] Zero runtime checked
- [ ] Great for libs checked

## Save this **TypeScript** note

@use title
@background field

Flatten nested intersections so IDE tooltips stay crisp

@button Bookmark for later

```caption
One tiny mapped helper turns ugly A & B & C intersections into clean flat object previews.

Flatten nested intersections so IDE tooltips stay crisp

#typescriptprettifyhelper #dx
```
