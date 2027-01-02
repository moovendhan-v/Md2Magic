---
app: md2video
version: 1
title: Prefer String Unions Over TS Enums
format: square
theme: light
accent: "#901cb5"
transition: cut
voice: bm_george
music: none
---

# Prefer String Unions Over TS Enums

@use title

Keep JavaScript output clean and tree-shakeable

@say Use plain string literal unions or as const objects instead of runtime TypeScript enums.

## Practical example

@use diff

```diff
-enum Status { Open = "open", Closed = "closed" }
+const STATUS = { Open: "open", Closed: "closed" } as const;
+type Status = (typeof STATUS)[keyof typeof STATUS];
```

@say Keep JavaScript output clean and tree-shakeable

## Step by step

@use steps

1. Clean emit: Baseline current behavior first.
2. No surprise: Make the smallest safe change.
3. Easy interop: Monitor after rollout.

@say Start by checking clean emit.
@say Apply no surprise carefully.
@say Finish with easy interop and watch metrics.

## Remember this

@use cards

- :file-text: Clean emit: Works natively with strip-types Node 22+
- :activity: No surprise: Numeric enums accept invalid numbers
- :check: Easy interop: Pass plain strings without importing enum

@say Clean emit, Works natively with strip-types Node 22+
@say No surprise, Numeric enums accept invalid numbers
@say Easy interop, Pass plain strings without importing enum
