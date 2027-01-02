---
app: md2image
version: 1
title: Merge Conditional Tailwind Classes Cleanly
sizes: carousel
theme: dark
accent: "#d84fb4"
background: gradient
font: mono
---

# Merge Conditional Tailwind Classes **Cleanly**

@use title
@label React

Combine clsx and tailwind-merge so overrides never conflict

## Key takeaways

@use cards
@background plain

- :layers: No specificity war: cn('px-4', 'px-6') yields 'px-6'
- :gauge: Clean API: Easy optional variant styling
- :clock: Standard kit: Built right into shadcn/ui

## Quick reference

@use code

```ts
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
export const cn = (...i) => twMerge(clsx(i));
```

## Action checklist

@use checklist
@background plain

- [x] No specificity war checked
- [ ] Clean API checked
- [ ] Standard kit checked

## Save this **React** note

@use title
@background field

Combine clsx and tailwind-merge so overrides never conflict

@button Bookmark for later

```caption
Use a tiny cn() helper so className props safely override base component padding or colors.

Combine clsx and tailwind-merge so overrides never conflict

#cnhelper #tailwindmerge #clsx
```
