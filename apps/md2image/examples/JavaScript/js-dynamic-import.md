---
app: md2image
version: 1
title: Load Heavy Modules Only When Clicked
sizes: linkedin, x
theme: light
accent: "#16a77f"
background: paper
font: narrow
---

# Load Heavy Modules Only When **Clicked**

@use title
@label JavaScript

Use await import() to trim startup JS in any app

## Step by step

@use steps
@background plain

1. Instant load: Smaller initial bundle for every visitor
2. Standard ESM: Works natively in browsers and Node
3. Cache friendly: Second click loads instantaneously

## At a glance

@use code

```js
button.onclick = async () => {
  const { exportPdf } = await import("./pdf.js");
  await exportPdf(doc);
};
```

## Quick check

@use checklist
@background plain

- [x] Instant load checked
- [ ] Standard ESM checked
- [ ] Cache friendly checked

## Keep it **simple**

@use punch

```caption
Defer rarely used PDF generators, charts, or syntax highlighters until users open them.

Use await import() to trim startup JS in any app

#dynamicimport #codesplitting #esm
```
