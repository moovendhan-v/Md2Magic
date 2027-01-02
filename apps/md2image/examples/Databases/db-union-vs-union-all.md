---
app: md2image
version: 1
title: Use UNION ALL When Deduplication Isn't Needed
sizes: square, linkedin
theme: light
accent: "#6a14d2"
background: corner
font: clean
---

# Use UNION ALL When Deduplication Isn't **Needed**

@use title
@label Databases

Skip costly sort-and-unique steps when combining SQL sets

## Step by step

@use steps
@background plain

1. Big savings: Skips memory/disk sort on huge logs
2. Intent clear: Signal whether dupes can occur
3. Match columns: Both SELECTs keep identical types

## At a glance

@use code

```text
UNION:     deduplicates (sorts/hashes — slower)
UNION ALL: concatenates as-is (fast)
```

## Quick check

@use checklist
@background plain

- [x] Big savings checked
- [ ] Intent clear checked
- [ ] Match columns checked

## Keep it **simple**

@use punch

```caption
Default to UNION ALL unless you truly want duplicate rows removed across branches.

Skip costly sort-and-unique steps when combining SQL sets

#unionvsunionall #sqlperformance
```
