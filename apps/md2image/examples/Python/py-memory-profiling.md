---
app: md2image
version: 1
title: Spot Python Memory Bloat Early
sizes: linkedin, carousel
theme: light
accent: "#97241c"
background: plain
font: narrow
---

# Spot Python Memory Bloat **Early**

@use title
@label Python

Use generators, __slots__, and tracemalloc before scaling RAM

## Copy-paste pattern

@use code
@background dots

```python
import tracemalloc
tracemalloc.start()
run_job()
print(tracemalloc.get_traced_memory())
```

## Three things to remember

@use cards

- :save: Zero extra pkg: Built straight into Python stdlib
- :file-text: Big win: Swap giant lists for generators or iterators
- :activity: Slots win: Trim millions of small class instances

## Before you ship

@use checklist
@background dots

- [x] Zero extra pkg checked
- [ ] Big win checked
- [ ] Slots win checked

## Save this **Python** note

@use title
@background field

Use generators, __slots__, and tracemalloc before scaling RAM

@button Bookmark for later

```caption
Measure real peak allocations locally with Python's built-in tracemalloc module.

Use generators, __slots__, and tracemalloc before scaling RAM

#tracemalloc #pythonmemory
```
