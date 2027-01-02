---
app: md2image
version: 1
title: Write Exact Cache Keys for Fast CI Builds
sizes: carousel, slide
theme: light
accent: "#914521"
background: plain
font: clean
---

# Write Exact Cache Keys for Fast CI **Builds**

@use title
@label DevOps

Invalidate stale CI caches cleanly whenever lockfiles change

## Copy-paste pattern

@use code
@background dots

```yaml
key: ${{ runner.os }}-node-${{ hashFiles('**/package-lock.json') }}
```

## Three things to remember

@use cards

- :save: Exact invalidation: New dep immediately refreshes cache
- :file-text: Add restore-keys: Fall back gracefully to prior prefix
- :activity: Measure hit rate: Skip caching tiny fast steps

## Before you ship

@use checklist
@background dots

- [x] Exact invalidation checked
- [ ] Add restore-keys checked
- [ ] Measure hit rate checked

## Save this **DevOps** note

@use title
@background field

Invalidate stale CI caches cleanly whenever lockfiles change

@button Bookmark for later

```caption
Hash the exact lockfile and OS/runtime version so CI never restores broken mismatched artifacts.

Invalidate stale CI caches cleanly whenever lockfiles change

#cicachekey #hashfiles #githubactions
```
