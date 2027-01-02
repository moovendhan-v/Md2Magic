---
app: md2video
version: 1
title: Catch Unhandled Rejections Cleanly
format: wide
theme: dark
accent: "#ddd84b"
transition: sheet
voice: af_heart
music: none
---

# Catch Unhandled Rejections Cleanly

@use title

Log context and exit cleanly on unrecoverable async bugs

@say Attach unhandledRejection and uncaughtException handlers so crashes trigger clean restarts.

## Key points to watch

@use cards

- :refresh-cw: Never stay zombie: Unknown state corrupts future requests
- :eye: Orchestrator restarts: Container restarts cleanly
- :tag: Prevent in CI: Enforce no-floating-promises lint rule

@say Never stay zombie, Unknown state corrupts future requests
@say Orchestrator restarts, Container restarts cleanly
@say Prevent in CI, Enforce no-floating-promises lint rule

## Practical example

@use code

```ts
process.on("unhandledRejection", (err) => {
  logger.fatal({ err }, "Unhandled rejection");
  process.exit(1);
});
```

@say Log context and exit cleanly on unrecoverable async bugs

## Rollout checklist

@use checklist

- [x] Never stay zombie verified in staging
- [ ] Orchestrator restarts verified in staging
- [ ] Prevent in CI verified in staging

@say Confirm never stay zombie and orchestrator restarts before shipping.
