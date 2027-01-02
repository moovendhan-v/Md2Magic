---
app: md2image
version: 1
title: Guard CSV Exports Against Formula Injection
sizes: carousel
theme: light
accent: "#b8530f"
background: dots
font: narrow
---

# Guard CSV Exports Against Formula **Injection**

@use title
@label Python

Prefix untrusted cells starting with =, +, -, or @

## Key takeaways

@use cards
@background plain

- :refresh-cw: Easy guard: Tiny helper protects every admin export
- :eye: Common finding: Frequently flagged in security audits
- :tag: Check UTF-8: Export clean UTF-8 with quoted fields

## Quick reference

@use code

```python
def safe_cell(val: str) -> str:
    return "'" + val if val[:1] in ("=", "+", "-", "@") else val
```

## Action checklist

@use checklist
@background plain

- [x] Easy guard checked
- [ ] Common finding checked
- [ ] Check UTF-8 checked

## Save this **Python** note

@use title
@background field

Prefix untrusted cells starting with =, +, -, or @

@button Bookmark for later

```caption
Opening raw user strings inside Excel can execute embedded formulas unless sanitized.

Prefix untrusted cells starting with =, +, -, or @

#csvinjection #excelformula #security
```
