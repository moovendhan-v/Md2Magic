---
app: md2image
version: 1
title: Use Decimal for Exact Currency Math in Python
sizes: story, instagram
theme: light
accent: "#217f9c"
background: paper
font: narrow
---

# Use Decimal for Exact Currency Math in **Python**

@use title
@label Python

Stop float rounding errors in invoices and tax calculations

## Step by step

@use steps
@background plain

1. String input: Decimal(0.1) keeps float error!
2. Quantize clear: Round explicitly with ROUND_HALF_UP
3. Integer alt: Store integer cents in Postgres & APIs

## At a glance

@use code

```python
from decimal import Decimal
total = Decimal("19.99") * Decimal("1.18")
```

## Quick check

@use checklist
@background plain

- [x] String input checked
- [ ] Quantize clear checked
- [ ] Integer alt checked

## Keep it **simple**

@use punch

```caption
Construct Decimal from strings (never floats) or store totals strictly as integer cents.

Stop float rounding errors in invoices and tax calculations

#pythondecimal #currencymath
```
