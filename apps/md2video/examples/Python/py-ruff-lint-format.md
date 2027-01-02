---
app: md2video
version: 1
title: Replace 4 Linters with One Fast Ruff Tool
format: wide
theme: dark
accent: "#4346db"
transition: sheet
voice: af_heart
music: none
---

# Replace 4 Linters with One Fast Ruff Tool

@use title

Lint, sort imports, and format Python in milliseconds

@say Use Ruff to replace flake8, isort, black, and pyupgrade with a single fast binary.

## Key points to watch

@use cards

- :tag: Blazing speed: Runs whole repo in milliseconds
- :database: Auto-fix safe: Cleans unused imports and style drift
- :server: CI single step: One config inside pyproject.toml

@say Blazing speed, Runs whole repo in milliseconds
@say Auto-fix safe, Cleans unused imports and style drift
@say CI single step, One config inside pyproject.toml

## Practical example

@use terminal

```console
$ ruff check .
$ ruff format --check .
```

@say Lint, sort imports, and format Python in milliseconds

## Rollout checklist

@use checklist

- [x] Blazing speed verified in staging
- [ ] Auto-fix safe verified in staging
- [ ] CI single step verified in staging

@say Confirm blazing speed and auto-fix safe before shipping.
