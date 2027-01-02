---
app: md2video
version: 1
title: Fast Reproducible Python with uv
format: wide
theme: dark
accent: "#2fc651"
transition: dip
voice: am_michael
music: none
---

# Fast Reproducible Python with uv

@use title

Replace slow pip installs with uv lockfiles in seconds

@say Use uv to manage Python versions, virtual environments, and deterministic lockfiles across CI.

## Key points to watch

@use cards

- :circle-check: 10x faster: Rust-powered resolver and cache
- :layers: Single lockfile: Exact hashes across every developer
- :gauge: CI friendly: Reproducible builds every push

@say 10x faster, Rust-powered resolver and cache
@say Single lockfile, Exact hashes across every developer
@say CI friendly, Reproducible builds every push

## Practical example

@use terminal

```console
$ uv sync --frozen
$ uv run pytest
```

@say Replace slow pip installs with uv lockfiles in seconds

## Rollout checklist

@use checklist

- [x] 10x faster verified in staging
- [ ] Single lockfile verified in staging
- [ ] CI friendly verified in staging

@say Confirm 10x faster and single lockfile before shipping.
