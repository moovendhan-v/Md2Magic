---
app: md2video
version: 1
title: Separate deploy from release
format: square
theme: dark
accent: "#a21caf"
transition: fade
voice: bf_emma
music: none
---

# Separate deploy from release

@use title

Ship code dark behind a flag, then roll out safely

@say Merging a big feature branch on release day creates huge risk. Feature flags let you deploy tiny commits daily and turn features on for users gradually.

## Wrap the new path

@use code

```ts checkout.ts
if (flags.isEnabled("new-checkout", user.id)) {
  return renderNewCheckout(cart);
}
return renderLegacyCheckout(cart);
```

@say Deterministic hashing on user ID ensures each customer sees a consistent experience as you ramp from five percent to one hundred.

## Rollout stages

@use steps

1. Internal team only in production.
2. Five percent of opted-in users.
3. Monitor conversion and errors closely.
4. Ramp to 100% and delete the old branch.

@say Schedule a cleanup task for every flag so dead conditionals never pile up in the codebase.

## Flag hygiene rules

@use cards

- :clock: Expiration date: Delete temporary launch flags after full rollout
- :circle-check: Safe defaults: Fall back to legacy behavior if flag service fails
- :eye: Audit changes: Log who toggled every production flag

@say Never leave unowned feature flags living permanently in critical checkout or auth paths.
