---
app: md2video
version: 1
title: Speed Up Builds with import type
format: wide
theme: light
accent: "#0f71a3"
transition: dip
voice: bf_emma
music: none
---

# Speed Up Builds with import type

@use title

Ensure type imports vanish completely at runtime

@say Use import type so bundlers and Node strip types cleanly without circular runtime imports.

## Key points to watch

@use cards

- :check: Avoids cycles: Breaks accidental runtime circular deps
- :circle-check: Enforce rule: Enable verbatimModuleSyntax in tsconfig
- :layers: Faster transpile: Works cleanly with esbuild and SWC

@say Avoids cycles, Breaks accidental runtime circular deps
@say Enforce rule, Enable verbatimModuleSyntax in tsconfig
@say Faster transpile, Works cleanly with esbuild and SWC

## Practical example

@use code

```ts
import type { Order } from "./order";
```

@say Ensure type imports vanish completely at runtime

## Rollout checklist

@use checklist

- [x] Avoids cycles verified in staging
- [ ] Enforce rule verified in staging
- [ ] Faster transpile verified in staging

@say Confirm avoids cycles and enforce rule before shipping.
