---
app: md2video
version: 1
title: Avoid KeyError Spam with dict.get & Counter
format: tall
theme: light
accent: "#1473bd"
transition: push
voice: bm_george
music: none
---

# Avoid KeyError Spam with dict.get & Counter

@use title

Write concise, safe dictionary aggregation in Python

@say Use .get(), collections.Counter, and defaultdict to remove verbose key-existence checks.

## Why it matters

@use cards

- :file-text: Readable: Single line beats 5-line if/else loop
- :activity: Fast C code: Counter counts millions quickly
- :check: Safe fallback: d.get('k', default) skips KeyError

@say Readable, Single line beats 5-line if/else loop
@say Fast C code, Counter counts millions quickly
@say Safe fallback, d.get('k', default) skips KeyError

## Quick snippet

@use code

```python
from collections import Counter
counts = Counter(e.status for e in events)
```

@say Use .get(), collections.Counter, and defaultdict to remove verbose key-existence checks.

## The takeaway

@use words

Write concise, safe dictionary aggregation in Python

@say Keep avoid keyerror spam with dict.get & counter simple, repeatable, and verified in CI.
