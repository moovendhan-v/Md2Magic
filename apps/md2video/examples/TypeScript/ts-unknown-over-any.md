---
app: md2video
version: 1
title: Prefer unknown Over any Always
format: wide
theme: light
accent: "#bc2039"
transition: sheet
voice: bf_emma
music: none
---

# Prefer unknown Over any Always

@use title

Stop silent type holes from spreading through your codebase

@say Type external JSON and caught errors as unknown so TypeScript forces explicit narrowing before use.

## Key points to watch

@use cards

- :layers: Forces guards: Prevents undefined is not a function
- :gauge: Localizes trust: Narrow once at system boundary
- :clock: ESLint rule: Ban explicit any in production code

@say Forces guards, Prevents undefined is not a function
@say Localizes trust, Narrow once at system boundary
@say ESLint rule, Ban explicit any in production code

## Practical example

@use diff

```diff
-catch (err: any) { log(err.message); }
+catch (err: unknown) {
+  log(err instanceof Error ? err.message : String(err));
}
```

@say Stop silent type holes from spreading through your codebase

## Rollout checklist

@use checklist

- [x] Forces guards verified in staging
- [ ] Localizes trust verified in staging
- [ ] ESLint rule verified in staging

@say Confirm forces guards and localizes trust before shipping.
