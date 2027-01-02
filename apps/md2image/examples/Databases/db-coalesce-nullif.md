---
app: md2image
version: 1
title: Handle Division by Zero with NULLIF
sizes: linkedin, carousel
theme: light
accent: "#1fa3a8"
background: dots
font: narrow
---

# Handle Division by Zero with **NULLIF**

@use title
@label Databases

Write safe SQL percentages without verbose CASE blocks

## Copy-paste pattern

@use code
@background plain

```sql
SELECT round(100.0 * errors / NULLIF(total, 0), 2) AS err_pct
FROM daily_stats;
```

## Three things to remember

@use cards

- :refresh-cw: No crash: NULLIF(0, 0) yields NULL instead of error
- :eye: Fallback clean: Wrap in COALESCE(..., 0) for UI display
- :tag: Concise SQL: One line replaces 4-line CASE

## Before you ship

@use checklist
@background plain

- [x] No crash checked
- [ ] Fallback clean checked
- [ ] Concise SQL checked

## Save this **Databases** note

@use title
@background field

Write safe SQL percentages without verbose CASE blocks

@button Bookmark for later

```caption
Combine COALESCE and NULLIF to handle missing values and zero denominators cleanly.

Write safe SQL percentages without verbose CASE blocks

#nullif #coalesce #divisionbyzerosql
```
