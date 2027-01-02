---
app: md2image
version: 1
title: Use StrEnum for Clean JSON & APIs
sizes: linkedin, x
theme: dark
accent: "#2fc665"
background: dots
font: bold
---

# Use StrEnum for Clean JSON & **APIs**

@use title
@label Python

Serialize Python enums naturally as plain strings (3.11+)

## Step by step

@use steps
@background plain

1. Clean logs: Prints 'open' not '<Status.OPEN>'
2. Pydantic ready: Validates cleanly from JSON strings
3. Typo proof: IDE autocompletes valid status names

## At a glance

@use code

```python
from enum import StrEnum
class Status(StrEnum):
    OPEN = "open"
    PAID = "paid"
```

## Quick check

@use checklist
@background plain

- [x] Clean logs checked
- [ ] Pydantic ready checked
- [ ] Typo proof checked

## Keep it **simple**

@use punch

```caption
Inherit from StrEnum so equality, logs, and JSON responses work without .value noise.

Serialize Python enums naturally as plain strings (3.11+)

#pythonstrenum #apienum
```
