---
app: md2video
version: 1
title: Close Pools Cleanly Before Exit
format: tall
theme: dark
accent: "#aaeb14"
transition: zoom
voice: af_heart
music: none
---

# Close Pools Cleanly Before Exit

@use title

Handle SIGINT and SIGTERM identically across dev and prod

@say Share one idempotent shutdown routine so duplicate signals never crash or skip pool teardown.

## Why it matters

@use cards

- :activity: Idempotent guard: Ignore repeated Ctrl+C presses
- :check: Exit 0: Signal clean shutdown to orchestrator
- :circle-check: Unref timers: Never keep event loop alive by accident

@say Idempotent guard, Ignore repeated Ctrl+C presses
@say Exit 0, Signal clean shutdown to orchestrator
@say Unref timers, Never keep event loop alive by accident

## Quick snippet

@use code

```ts
let closing = false;
for (const sig of ["SIGTERM", "SIGINT"]) {
  process.on(sig, () => { if (!closing) { closing = true; void stop(); } });
}
```

@say Share one idempotent shutdown routine so duplicate signals never crash or skip pool teardown.

## The takeaway

@use words

Handle SIGINT and SIGTERM identically across dev and prod

@say Keep close pools cleanly before exit simple, repeatable, and verified in CI.
