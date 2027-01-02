---
app: md2image
version: 1
title: Narrow Object Variants with the `in` Operator
sizes: carousel
theme: dark
accent: "#58da7a"
background: glow
font: mono
---

# Narrow Object Variants with the `in` **Operator**

@use title
@label TypeScript

Check property existence safely on plain union objects

## Key takeaways

@use cards
@background plain

- :check: Works external: Great for third-party API shapes
- :circle-check: Simple JS: Compiles directly to native `in` check
- :layers: Avoid optional: Clearer than checking undefined flags

## Quick reference

@use code

```ts
if ("error" in result) return showError(result.error);
return showData(result.data);
```

## Action checklist

@use checklist
@background plain

- [x] Works external checked
- [ ] Simple JS checked
- [ ] Avoid optional checked

## Save this **TypeScript** note

@use title
@background field

Check property existence safely on plain union objects

@button Bookmark for later

```caption
Use if ('error' in res) to differentiate API payloads cleanly even without a kind tag.

Check property existence safely on plain union objects

#typescriptinnarrowing
```
