---
app: md2image
version: 1
title: Add global-error.tsx for Root Layout Crashes
sizes: story, instagram
theme: dark
accent: "#a7d651"
background: gradient
font: bold
---

# Add global-error.tsx for Root Layout **Crashes**

@use title
@label Nextjs

Catch catastrophic failures gracefully even in the root shell

## Step by step

@use steps
@background plain

1. Include html/body: Required since it replaces root layout
2. Keep tiny: Zero risky imports inside fallback
3. Alert always: Report fatal crashes to telemetry

## At a glance

@use code

```tsx
"use client";
export default function GlobalError({ reset }: { reset: () => void }) {
  return <html><body><h2>Something broke</h2><button onClick={reset}>Retry</button></body></html>;
}
```

## Quick check

@use checklist
@background plain

- [x] Include html/body checked
- [ ] Keep tiny checked
- [ ] Alert always checked

## Keep it **simple**

@use punch

```caption
Remember error.tsx does not catch errors thrown by its sibling layout.tsx — global-error.tsx does.

Catch catastrophic failures gracefully even in the root shell

#globalerrortsx #nextjs
```
