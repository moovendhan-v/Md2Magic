---
app: md2video
version: 1
title: Memoize Pure Functions with lru_cache
format: square
theme: light
accent: "#1d9520"
transition: circle
voice: bf_emma
music: none
---

# Memoize Pure Functions with lru_cache

@use title

Cache repeated config parses and pure lookups effortlessly

@say Decorate pure deterministic helpers with @functools.lru_cache(maxsize=...) while bounding memory.

## Practical example

@use code

```python
from functools import lru_cache
@lru_cache(maxsize=128)
def parse_regex(pat: str): return re.compile(pat)
```

@say Cache repeated config parses and pure lookups effortlessly

## Step by step

@use steps

1. Bounded size: Baseline current behavior first.
2. Hashable args: Make the smallest safe change.
3. Never mutable: Monitor after rollout.

@say Start by checking bounded size.
@say Apply hashable args carefully.
@say Finish with never mutable and watch metrics.

## Remember this

@use cards

- :check: Bounded size: Always pass maxsize to prevent leaks
- :circle-check: Hashable args: Works on strings, ints, tuples
- :layers: Never mutable: Do not return shared lists callers edit

@say Bounded size, Always pass maxsize to prevent leaks
@say Hashable args, Works on strings, ints, tuples
@say Never mutable, Do not return shared lists callers edit
