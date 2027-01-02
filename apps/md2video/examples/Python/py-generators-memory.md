---
app: md2video
version: 1
title: Stream Huge Files with Python Generators
format: square
theme: dark
accent: "#ec3ca7"
transition: circle
voice: am_michael
music: none
---

# Stream Huge Files with Python Generators

@use title

Process gigabyte CSV logs without blowing container RAM

@say Yield one row at a time with generator expressions instead of loading entire files into lists.

## Practical example

@use code

```python
def errors(path: str):
    with open(path, encoding="utf-8") as f:
        for line in f:
            if "ERROR" in line: yield line
```

@say Process gigabyte CSV logs without blowing container RAM

## Step by step

@use steps

1. O(1) RAM: Baseline current behavior first.
2. Stop early: Make the smallest safe change.
3. Chain stages: Monitor after rollout.

@say Start by checking o(1) ram.
@say Apply stop early carefully.
@say Finish with chain stages and watch metrics.

## Remember this

@use cards

- :refresh-cw: O(1) RAM: Constant memory regardless of file size
- :eye: Stop early: Breaks cleanly once limit is reached
- :tag: Chain stages: Compose small readable filters

@say O(1) RAM, Constant memory regardless of file size
@say Stop early, Breaks cleanly once limit is reached
@say Chain stages, Compose small readable filters
