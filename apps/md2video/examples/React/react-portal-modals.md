---
app: md2video
version: 1
title: Render Modals & Tooltips with Portals
format: wide
theme: dark
accent: "#3c6ae2"
transition: dip
voice: am_michael
music: none
---

# Render Modals & Tooltips with Portals

@use title

Stop parent overflow:hidden from clipping popovers

@say Mount overlays into document.body with createPortal so z-index stacking always works cleanly.

## Key points to watch

@use cards

- :tag: Trap focus: Keep Tab inside open modal dialogs
- :database: Escape closes: Always support keyboard dismissal
- :server: Prefer Radix: Battle-tested accessible primitives

@say Trap focus, Keep Tab inside open modal dialogs
@say Escape closes, Always support keyboard dismissal
@say Prefer Radix, Battle-tested accessible primitives

## Practical example

@use code

```tsx
return createPortal(<Dialog>{children}</Dialog>, document.body);
```

@say Stop parent overflow:hidden from clipping popovers

## Rollout checklist

@use checklist

- [x] Trap focus verified in staging
- [ ] Escape closes verified in staging
- [ ] Prefer Radix verified in staging

@say Confirm trap focus and escape closes before shipping.
