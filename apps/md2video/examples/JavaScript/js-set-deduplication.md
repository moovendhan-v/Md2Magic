---
app: md2video
version: 1
title: Fast Lookups & Dedup with Set
format: wide
theme: dark
accent: "#53d520"
transition: sheet
voice: am_michael
music: none
---

# Fast Lookups & Dedup with Set

@use title

Replace O(n²) array .includes() loops with O(1) Sets

@say Convert lookup lists to Set for instant membership checks and clean one-line deduplication.

## Key points to watch

@use cards

- :circle-check: Huge speedup: Linear O(n) instead of quadratic O(n²)
- :layers: Preserves order: Set iterates in insertion order
- :gauge: Cleaner diffs: Easier to read at a glance

@say Huge speedup, Linear O(n) instead of quadratic O(n²)
@say Preserves order, Set iterates in insertion order
@say Cleaner diffs, Easier to read at a glance

## Practical example

@use diff

```diff
-const unique = arr.filter((x, i) => arr.indexOf(x) === i);
+const unique = [...new Set(arr)];
```

@say Replace O(n²) array .includes() loops with O(1) Sets

## Rollout checklist

@use checklist

- [x] Huge speedup verified in staging
- [ ] Preserves order verified in staging
- [ ] Cleaner diffs verified in staging

@say Confirm huge speedup and preserves order before shipping.
