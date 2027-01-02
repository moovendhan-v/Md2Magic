---
app: md2image
version: 1
title: Read the Last Array Item Cleanly with .at(-1)
sizes: linkedin, x
theme: dark
accent: "#d9493a"
background: grid
font: mono
---

# Read the Last Array Item Cleanly with **.at(-1)**

@use title
@label JavaScript

Drop ugly arr[arr.length - 1] boilerplate everywhere

## Step by step

@use steps
@background plain

1. Works strings: 'file.ts'.at(-1) === 's'
2. Safe miss: Returns undefined when out of range
3. Standard ES2022: Supported across all modern runtimes

## At a glance

@use code

```diff
-const last = items[items.length - 1];
+const last = items.at(-1);
```

## Quick check

@use checklist
@background plain

- [x] Works strings checked
- [ ] Safe miss checked
- [ ] Standard ES2022 checked

## Keep it **simple**

@use punch

```caption
Use .at() on arrays and strings for clean readable indexing from either end.

Drop ugly arr[arr.length - 1] boilerplate everywhere

#arrayat #negativeindex #es2022
```
