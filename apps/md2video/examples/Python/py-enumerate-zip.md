---
app: md2video
version: 1
title: Loop Cleanly with enumerate and zip
format: wide
theme: light
accent: "#c27f19"
transition: sheet
voice: bm_george
music: none
---

# Loop Cleanly with enumerate and zip

@use title

Skip manual index counters in Python for-loops

@say Use enumerate() for indices and zip(..., strict=True) to pair matching sequences safely.

## Key points to watch

@use cards

- :layers: Catches mismatch: strict=True fails on unequal lengths
- :gauge: No off-by-one: Cleaner than range(len(items))
- :clock: Pythonic idiom: Instant readability in reviews

@say Catches mismatch, strict=True fails on unequal lengths
@say No off-by-one, Cleaner than range(len(items))
@say Pythonic idiom, Instant readability in reviews

## Practical example

@use code

```python
for name, score in zip(names, scores, strict=True):
    print(name, score)
```

@say Skip manual index counters in Python for-loops

## Rollout checklist

@use checklist

- [x] Catches mismatch verified in staging
- [ ] No off-by-one verified in staging
- [ ] Pythonic idiom verified in staging

@say Confirm catches mismatch and no off-by-one before shipping.
