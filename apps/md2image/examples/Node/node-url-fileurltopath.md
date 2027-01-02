---
app: md2image
version: 1
title: Convert import.meta.url Safely Across OSes
sizes: linkedin, carousel
theme: dark
accent: "#e6376f"
background: plain
font: bold
---

# Convert import.meta.url Safely Across **OSes**

@use title
@label Node

Handle Windows spaces and paths reliably in ESM tools

## Copy-paste pattern

@use code
@background dots

```js
import { fileURLToPath } from "node:url";
const dir = fileURLToPath(new URL(".", import.meta.url));
```

## Three things to remember

@use cards

- :clock: Spaces safe: Decodes %20 properly on every OS
- :refresh-cw: Windows safe: Avoids leading /C:/ pathname bug
- :eye: Modern bonus: import.meta.dirname works in Node 20.11+

## Before you ship

@use checklist
@background dots

- [x] Spaces safe checked
- [ ] Windows safe checked
- [ ] Modern bonus checked

## Save this **Node** note

@use title
@background field

Handle Windows spaces and paths reliably in ESM tools

@button Bookmark for later

```caption
Use fileURLToPath(new URL(..., import.meta.url)) instead of slicing .pathname strings.

Handle Windows spaces and paths reliably in ESM tools

#fileurltopath #importmetaurl #esm
```
