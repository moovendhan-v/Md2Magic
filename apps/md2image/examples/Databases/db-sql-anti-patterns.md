---
app: md2image
version: 1
title: Five SQL Anti-Patterns to Stop Today
sizes: instagram, linkedin
theme: light
accent: "#449712"
background: glow
font: clean
---

# Five SQL Anti-Patterns to Stop **Today**

@use title
@label Databases

Spot SELECT *, implicit casts, and leading wildcards fast

## Key takeaways

@use cards
@background plain

- :tag: Sargable SQL: Compare ts >= '2026-01-01' directly
- :database: Narrow projections: Fetch only columns you render
- :server: Review queries: Run EXPLAIN on every new hot path

## Quick reference

@use code

```text
1. SELECT * on wide tables
2. Function wrapping indexed col (WHERE year(ts)=2026)
3. LIKE '%term' without pg_trgm
4. Offset pagination on huge tables
5. Missing foreign key indexes
```

## Action checklist

@use checklist
@background plain

- [x] Sargable SQL checked
- [ ] Narrow projections checked
- [ ] Review queries checked

## Save this **Databases** note

@use title
@background field

Spot SELECT *, implicit casts, and leading wildcards fast

@button Bookmark for later

```caption
Quick code review guide for catching the most common slow SQL habits.

Spot SELECT *, implicit casts, and leading wildcards fast

#sqlantipatterns #sargable #codereview
```
