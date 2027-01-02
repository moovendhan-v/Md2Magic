---
app: md2image
version: 1
title: Duck Typing with Python typing.Protocol
sizes: square, linkedin
theme: dark
accent: "#5343db"
background: plain
font: mono
---

# Duck Typing with Python **typing.Protocol**

@use title
@label Python

Write clean testable interfaces without forced inheritance

## Step by step

@use steps
@background dots

1. Go-style interfaces: No need to subclass Store
2. Easy tests: Pass tiny fake class in unit tests
3. Checked static: mypy/pyright verifies signatures

## At a glance

@use code

```python
class Store(Protocol):
    def get(self, key: str) -> str | None: ...
```

## Quick check

@use checklist
@background dots

- [x] Go-style interfaces checked
- [ ] Easy tests checked
- [ ] Checked static checked

## Keep it **simple**

@use punch

```caption
Define structural Protocols so mocks and real adapters plug in seamlessly.

Write clean testable interfaces without forced inheritance

#pythonprotocol #structuraltyping
```
