---
app: md2video
version: 1
title: Lighter Objects with dataclass(slots=True)
format: wide
theme: light
accent: "#218f9c"
transition: wipe
voice: bm_george
music: none
---

# Lighter Objects with dataclass(slots=True)

@use title

Cut boilerplate and memory overhead on data models

@say Use frozen slotted dataclasses for immutable value objects with clear __repr__ and equality.

## Key points to watch

@use cards

- :clock: Less RAM: skips per-instance __dict__ allocation
- :refresh-cw: Immutable safe: Hashable for sets and cache keys
- :eye: Clean diffs: No repetitive __init__ boilerplate

@say Less RAM, skips per-instance __dict__ allocation
@say Immutable safe, Hashable for sets and cache keys
@say Clean diffs, No repetitive __init__ boilerplate

## Practical example

@use code

```python
@dataclass(frozen=True, slots=True)
class Point:
    x: int
    y: int
```

@say Cut boilerplate and memory overhead on data models

## Rollout checklist

@use checklist

- [x] Less RAM verified in staging
- [ ] Immutable safe verified in staging
- [ ] Clean diffs verified in staging

@say Confirm less ram and immutable safe before shipping.
