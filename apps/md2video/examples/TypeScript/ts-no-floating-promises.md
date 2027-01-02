---
app: md2video
version: 1
title: Catch Unawaited Promises with ESLint
format: wide
theme: light
accent: "#bd28b0"
transition: sheet
voice: bm_george
music: none
---

# Catch Unawaited Promises with ESLint

@use title

Stop silent unhandled rejections in async TypeScript

@say Turn on @typescript-eslint/no-floating-promises so forgotten await keywords fail CI immediately.

## Key points to watch

@use cards

- :eye: Real bugs: Catches forgotten await db.save()
- :tag: Explicit fire: Prefix intentional background calls with void
- :database: Safer tests: Stops tests passing before assertions run

@say Real bugs, Catches forgotten await db.save()
@say Explicit fire, Prefix intentional background calls with void
@say Safer tests, Stops tests passing before assertions run

## Practical example

@use terminal

```console
$ npx eslint --rule "@typescript-eslint/no-floating-promises: error" src/
```

@say Stop silent unhandled rejections in async TypeScript

## Rollout checklist

@use checklist

- [x] Real bugs verified in staging
- [ ] Explicit fire verified in staging
- [ ] Safer tests verified in staging

@say Confirm real bugs and explicit fire before shipping.
