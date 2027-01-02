---
app: md2image
version: 1
title: Ten TypeScript Utility Types Cheat Sheet
sizes: square, linkedin
theme: dark
accent: "#49a5d4"
background: plain
font: bold
---

# Ten TypeScript Utility Types Cheat **Sheet**

@use title
@label TypeScript

Transform existing types fast without duplicating fields

## Step by step

@use steps
@background dots

1. DRY models: Derive DTOs from domain entities
2. Chain cleanly: Partial<Pick<User, 'name'>>
3. IDE friendly: Hover expanded type with Prettify helper

## At a glance

@use code

```text
Partial<T>    Required<T>    Readonly<T>
Pick<T, K>    Omit<T, K>     Record<K, V>
ReturnType<F> Awaited<P>     Extract / Exclude
```

## Quick check

@use checklist
@background dots

- [x] DRY models checked
- [ ] Chain cleanly checked
- [ ] IDE friendly checked

## Keep it **simple**

@use punch

```caption
Pocket reference for Partial, Required, Readonly, Pick, Omit, Record, Extract, Exclude, ReturnType, Awaited.

Transform existing types fast without duplicating fields

#typescriptutilitytypescheatsheet
```
