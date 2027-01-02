---
app: md2image
version: 1
title: Modern Python Config in One pyproject.toml
sizes: carousel, blog
theme: dark
accent: "#e2da50"
background: glow
font: mono
---

# Modern Python Config in One **pyproject.toml**

@use title
@label Python

Unify metadata, Ruff, mypy, and pytest inside one file

## Copy-paste pattern

@use code
@background plain

```toml
[project]
name = "api"
requires-python = ">=3.12"

[tool.ruff]
line-length = 100
```

## Three things to remember

@use cards

- :check: Standard PEP: Supported by uv, pip, Ruff, and pytest
- :circle-check: Single view: Every repo rule lives in one place
- :layers: Easy onboard: Clean consistent Python project layout

## Before you ship

@use checklist
@background plain

- [x] Standard PEP checked
- [ ] Single view checked
- [ ] Easy onboard checked

## Save this **Python** note

@use title
@background field

Unify metadata, Ruff, mypy, and pytest inside one file

@button Bookmark for later

```caption
Retire scattered setup.cfg, .flake8, and pytest.ini clutter in favor of standard pyproject.toml.

Unify metadata, Ruff, mypy, and pytest inside one file

#pyprojecttoml #pep621 #python
```
