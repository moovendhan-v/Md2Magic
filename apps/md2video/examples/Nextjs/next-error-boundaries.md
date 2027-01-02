---
app: md2video
version: 1
title: Handle Failures Cleanly with error.tsx
format: square
theme: light
accent: "#c11092"
transition: slide
voice: bm_george
music: none
---

# Handle Failures Cleanly with error.tsx

@use title

Give users a retry button when a route segment throws

@say Add error.tsx inside App Router segments and global-error.tsx at root for graceful recovery.

## Practical example

@use code

```tsx
"use client";
export default function Error({ reset }: { reset: () => void }) {
  return <button onClick={reset}>Try again</button>;
}
```

@say Give users a retry button when a route segment throws

## Step by step

@use steps

1. Segment scoped: Baseline current behavior first.
2. Log safely: Make the smallest safe change.
3. Always client: Monitor after rollout.

@say Start by checking segment scoped.
@say Apply log safely carefully.
@say Finish with always client and watch metrics.

## Remember this

@use cards

- :file-text: Segment scoped: Sidebar and header keep working
- :activity: Log safely: Report error.digest without leaking stack
- :check: Always client: error.tsx must begin with 'use client'

@say Segment scoped, Sidebar and header keep working
@say Log safely, Report error.digest without leaking stack
@say Always client, error.tsx must begin with 'use client'
