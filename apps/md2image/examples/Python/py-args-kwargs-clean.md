---
app: md2image
version: 1
title: Keep *args & **kwargs Clear in APIs
sizes: linkedin, carousel
theme: dark
accent: "#3a9fee"
background: gradient
font: mono
---

# Keep *args & **kwargs Clear in **APIs**

@use title
@label Python

Use keyword-only arguments (*) for safe boolean flags

## Copy-paste pattern

@use code
@background plain

```python
def send_email(to: str, *, dry_run: bool = False): ...
```

## Three things to remember

@use cards

- :layers: Self-documenting: send_email('a@b.com', dry_run=True)
- :gauge: Easy evolve: Add new keyword defaults without breaks
- :clock: Skip mystery: Reserve **kwargs for thin wrappers

## Before you ship

@use checklist
@background plain

- [x] Self-documenting checked
- [ ] Easy evolve checked
- [ ] Skip mystery checked

## Save this **Python** note

@use title
@background field

Use keyword-only arguments (*) for safe boolean flags

@button Bookmark for later

```caption
Force callers to name optional arguments explicitly so positional mix-ups become impossible.

Use keyword-only arguments (*) for safe boolean flags

#pythonkeywordonlyargs #cleanapi
```
