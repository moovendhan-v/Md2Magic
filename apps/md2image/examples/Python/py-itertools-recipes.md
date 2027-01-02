---
app: md2image
version: 1
title: Stop Writing Manual Chunk Loops (batched)
sizes: square, linkedin
theme: light
accent: "#6cbf12"
background: gradient
font: clean
---

# Stop Writing Manual Chunk Loops **(batched)**

@use title
@label Python

Use itertools.batched, chain, and islice from stdlib

## Step by step

@use steps
@background plain

1. Zero dep: Built straight into Python 3.12+
2. Clean SQL/API: Ideal for batching 100-item chunks
3. Lazy memory: Yields one slice at a time

## At a glance

@use code

```python
from itertools import batched
for chunk in batched(user_ids, 100):
    bulk_send(chunk)
```

## Quick check

@use checklist
@background plain

- [x] Zero dep checked
- [ ] Clean SQL/API checked
- [ ] Lazy memory checked

## Keep it **simple**

@use punch

```caption
Leverage battle-tested C-speed helpers inside Python's standard library.

Use itertools.batched, chain, and islice from stdlib

#itertoolsbatched #pythonstdlib
```
