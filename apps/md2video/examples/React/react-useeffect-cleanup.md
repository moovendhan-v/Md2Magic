---
app: md2video
version: 1
title: Always Clean Up React Effects
format: square
theme: light
accent: "#129756"
transition: cut
voice: bf_emma
music: none
---

# Always Clean Up React Effects

@use title

Stop duplicate listeners and stale timers on unmount

@say Return a cleanup function from useEffect whenever subscribing to events, sockets, or timers.

## Practical example

@use code

```tsx
useEffect(() => {
  const id = setInterval(tick, 1000);
  return () => clearInterval(id);
}, []);
```

@say Stop duplicate listeners and stale timers on unmount

## Step by step

@use steps

1. StrictMode catches it: Baseline current behavior first.
2. Abort fetch: Make the smallest safe change.
3. Event listeners: Monitor after rollout.

@say Start by checking strictmode catches it.
@say Apply abort fetch carefully.
@say Finish with event listeners and watch metrics.

## Remember this

@use cards

- :network: StrictMode catches it: Double-mounts reveal missing cleanups
- :save: Abort fetch: Cancel stale requests on param change
- :file-text: Event listeners: Remove exact listener reference

@say StrictMode catches it, Double-mounts reveal missing cleanups
@say Abort fetch, Cancel stale requests on param change
@say Event listeners, Remove exact listener reference
