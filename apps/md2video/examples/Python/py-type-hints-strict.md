---
app: md2video
version: 1
title: Catch Bugs Early with Python Type Hints
format: wide
theme: light
accent: "#82bf12"
transition: sheet
voice: bf_emma
music: none
---

# Catch Bugs Early with Python Type Hints

@use title

Check FastAPI and backend logic with mypy or pyright

@say Add explicit type annotations on function signatures so IDE refactors and CI catch mismatches early.

## Key points to watch

@use cards

- :file-text: Built-in syntax: No runtime cost for standard hints
- :activity: Strict CI: Run mypy --strict on new modules
- :check: FastAPI bonus: Generates OpenAPI docs automatically

@say Built-in syntax, No runtime cost for standard hints
@say Strict CI, Run mypy --strict on new modules
@say FastAPI bonus, Generates OpenAPI docs automatically

## Practical example

@use code

```python
def total_cents(prices: list[int], tax: float = 0.0) -> int:
    return round(sum(prices) * (1 + tax))
```

@say Check FastAPI and backend logic with mypy or pyright

## Rollout checklist

@use checklist

- [x] Built-in syntax verified in staging
- [ ] Strict CI verified in staging
- [ ] FastAPI bonus verified in staging

@say Confirm built-in syntax and strict ci before shipping.
