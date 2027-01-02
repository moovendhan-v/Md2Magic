---
app: md2video
version: 1
title: Link Labels & Inputs with useId
format: square
theme: light
accent: "#a62321"
transition: slide
voice: bf_emma
music: none
---

# Link Labels & Inputs with useId

@use title

Generate collision-free IDs safe for SSR hydration

@say Use React's useId instead of random counters so server and client HTML attributes match.

## Practical example

@use code

```tsx
const id = useId();
return <><label htmlFor={id}>Email</label><input id={id} /></>;
```

@say Generate collision-free IDs safe for SSR hydration

## Step by step

@use steps

1. SSR safe: Baseline current behavior first.
2. Reusable forms: Make the smallest safe change.
3. Never list key: Monitor after rollout.

@say Start by checking ssr safe.
@say Apply reusable forms carefully.
@say Finish with never list key and watch metrics.

## Remember this

@use cards

- :database: SSR safe: Zero hydration mismatch warnings
- :server: Reusable forms: Safe even when component mounts twice
- :network: Never list key: useId is for DOM relationships, not keys

@say SSR safe, Zero hydration mismatch warnings
@say Reusable forms, Safe even when component mounts twice
@say Never list key, useId is for DOM relationships, not keys
