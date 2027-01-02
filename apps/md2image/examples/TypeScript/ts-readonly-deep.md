---
app: md2image
version: 1
title: Freeze Nested Constants Safely
sizes: linkedin, x
theme: dark
accent: "#e3ca45"
background: gradient
font: bold
---

# Freeze Nested Constants **Safely**

@use title
@label TypeScript

Remember readonly only guards one shallow level

## Step by step

@use steps
@background plain

1. Shallow trap: Plain readonly array still holds mutable items
2. as const deep: Marks nested literals readonly recursively
3. Runtime guard: Add Object.freeze only if untrusted code runs

## At a glance

@use code

```ts
const CFG = { api: { timeoutMs: 3000 } } as const;
```

## Quick check

@use checklist
@background plain

- [x] Shallow trap checked
- [ ] as const deep checked
- [ ] Runtime guard checked

## Keep it **simple**

@use punch

```caption
Use DeepReadonly or Object.freeze carefully for shared app config maps.

Remember readonly only guards one shallow level

#asconstdeep #typescriptreadonly
```
