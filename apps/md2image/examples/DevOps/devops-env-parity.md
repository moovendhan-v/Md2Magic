---
app: md2image
version: 1
title: Keep Dev, Staging, and Prod Aligned
sizes: carousel
theme: dark
accent: "#47d76f"
background: plain
font: mono
---

# Keep Dev, Staging, and Prod **Aligned**

@use title
@label DevOps

Eliminate 'worked on my machine' deploy surprises

## Key takeaways

@use cards
@background dots

- :clock: Catches real bugs: SQL dialects and locks behave identically
- :refresh-cw: Fast onboard: docker compose up starts whole stack
- :eye: Mirror config: Test prod-like flags in staging

## Quick reference

@use code

```text
Match: DB major version, runtime major, env var names
Avoid: SQLite locally when prod runs PostgreSQL!
```

## Action checklist

@use checklist
@background dots

- [x] Catches real bugs checked
- [ ] Fast onboard checked
- [ ] Mirror config checked

## Save this **DevOps** note

@use title
@background field

Eliminate 'worked on my machine' deploy surprises

@button Bookmark for later

```caption
Run the same database engine, Node major, and container image shape across every environment.

Eliminate 'worked on my machine' deploy surprises

#devprodparity #dockercompose
```
