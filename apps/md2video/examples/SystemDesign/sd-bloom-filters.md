---
app: md2video
version: 1
title: Skip Disk Lookups Fast with Bloom Filters
format: wide
theme: light
accent: "#bd3928"
transition: wipe
voice: bm_george
music: none
---

# Skip Disk Lookups Fast with Bloom Filters

@use title

Check 'definitely not present' in tiny fixed RAM

@say Use Bloom filters in caches, databases, and blocklists to short-circuit negative lookups cheaply.

## Key points to watch

@use cards

- :eye: Tiny memory: Bits instead of storing full keys
- :tag: Zero false negatives: Safe fast-path filter
- :database: No deletes: Use counting filter if removals needed

@say Tiny memory, Bits instead of storing full keys
@say Zero false negatives, Safe fast-path filter
@say No deletes, Use counting filter if removals needed

## Practical example

@use code

```text
Definitely NOT in set -> skip DB/disk immediately
Maybe in set          -> perform exact lookup
```

@say Check 'definitely not present' in tiny fixed RAM

## Rollout checklist

@use checklist

- [x] Tiny memory verified in staging
- [ ] Zero false negatives verified in staging
- [ ] No deletes verified in staging

@say Confirm tiny memory and zero false negatives before shipping.
