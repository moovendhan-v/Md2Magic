---
app: md2image
version: 1
title: Four Useful Python f-string Shortcuts
sizes: carousel
theme: light
accent: "#8b9e1f"
background: paper
font: clean
---

# Four Useful Python f-string **Shortcuts**

@use title
@label Python

Debug variables, format numbers, and pad dates cleanly

## Key takeaways

@use cards
@background plain

- :circle-check: Fastest format: Beats % and .format() in readability
- :layers: Zero typos: {x=} prints name and value together
- :gauge: Safe SQL note: Never interpolate SQL with f-strings!

## Quick reference

@use code

```python
f"{count:,}"        # 1,234,567
f"{ratio:.1%}"      # 94.2%
f"{status=}"        # status='paid'
```

## Action checklist

@use checklist
@background plain

- [x] Fastest format checked
- [ ] Zero typos checked
- [ ] Safe SQL note checked

## Save this **Python** note

@use title
@background field

Debug variables, format numbers, and pad dates cleanly

@button Bookmark for later

```caption
Use f'{var=}' for instant debug prints and format specs for aligned reports.

Debug variables, format numbers, and pad dates cleanly

#pythonfstring #debug #formatting
```
