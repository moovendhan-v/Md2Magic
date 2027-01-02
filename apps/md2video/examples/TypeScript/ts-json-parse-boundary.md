---
app: md2video
version: 1
title: Type JSON.parse Results Safely
format: square
theme: dark
accent: "#a5eb33"
transition: cut
voice: am_michael
music: none
---

# Type JSON.parse Results Safely

@use title

Wrap JSON.parse in unknown plus schema validation

@say Remember JSON.parse returns any by default — always assign to unknown and validate at runtime.

## Practical example

@use code

```ts
function readConfig(raw: string) {
  const data: unknown = JSON.parse(raw);
  return ConfigSchema.parse(data);
}
```

@say Wrap JSON.parse in unknown plus schema validation

## Step by step

@use steps

1. Stops lies: Baseline current behavior first.
2. Clear error: Make the smallest safe change.
3. Reuse schema: Monitor after rollout.

@say Start by checking stops lies.
@say Apply clear error carefully.
@say Finish with reuse schema and watch metrics.

## Remember this

@use cards

- :tag: Stops lies: Type assertion as Config skips checks
- :database: Clear error: Fails immediately on corrupt JSON shape
- :server: Reuse schema: One contract for docs, tests, runtime

@say Stops lies, Type assertion as Config skips checks
@say Clear error, Fails immediately on corrupt JSON shape
@say Reuse schema, One contract for docs, tests, runtime
