---
app: md2video
version: 1
title: Use useRef for Values That Don't Render
format: wide
theme: light
accent: "#611395"
transition: wipe
voice: bm_george
music: none
---

# Use useRef for Values That Don't Render

@use title

Store timer IDs, DOM nodes, and previous values cleanly

@say Put mutable values in useRef when changing them should not trigger another React render.

## Key points to watch

@use cards

- :network: Zero re-render: Updating .current stays silent
- :save: DOM focus: Imperatively manage focus and scroll
- :file-text: Never read in render: Keep render functions pure

@say Zero re-render, Updating .current stays silent
@say DOM focus, Imperatively manage focus and scroll
@say Never read in render, Keep render functions pure

## Practical example

@use code

```tsx
const inputRef = useRef<HTMLInputElement>(null);
inputRef.current?.focus();
```

@say Store timer IDs, DOM nodes, and previous values cleanly

## Rollout checklist

@use checklist

- [x] Zero re-render verified in staging
- [ ] DOM focus verified in staging
- [ ] Never read in render verified in staging

@say Confirm zero re-render and dom focus before shipping.
