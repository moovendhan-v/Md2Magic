---
app: md2video
version: 1
title: Prevent ID Mix-Ups with Branded Types
format: square
theme: dark
accent: "#58da69"
transition: cut
voice: af_heart
music: none
---

# Prevent ID Mix-Ups with Branded Types

@use title

Stop passing an OrderId where a UserId is expected

@say Tag primitive strings with phantom brand symbols so mismatched domain IDs fail at compile time.

## Practical example

@use code

```ts
type UserId = string & { readonly __brand: "UserId" };
type OrderId = string & { readonly __brand: "OrderId" };
```

@say Stop passing an OrderId where a UserId is expected

## Step by step

@use steps

1. Zero runtime cost: Baseline current behavior first.
2. Catches swap bugs: Make the smallest safe change.
3. Tiny helpers: Monitor after rollout.

@say Start by checking zero runtime cost.
@say Apply catches swap bugs carefully.
@say Finish with tiny helpers and watch metrics.

## Remember this

@use cards

- :gauge: Zero runtime cost: Erased completely after compilation
- :clock: Catches swap bugs: Great for cents, IDs, and URLs
- :refresh-cw: Tiny helpers: Parse once when reading from DB or API

@say Zero runtime cost, Erased completely after compilation
@say Catches swap bugs, Great for cents, IDs, and URLs
@say Tiny helpers, Parse once when reading from DB or API
