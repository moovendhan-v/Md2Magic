---
app: md2image
version: 1
title: Normalize First, Denormalize When Measured
sizes: story, instagram
theme: light
accent: "#aaa31d"
background: dots
font: clean
---

# Normalize First, Denormalize When **Measured**

@use title
@label Databases

Keep writes consistent without killing read performance

## Step by step

@use steps
@background plain

1. Default clean: Start normalized for transactional apps
2. Copy wisely: Order snapshot price must stay historical
3. Sync safely: Maintain copies inside transactions

## At a glance

@use code

```text
Normalized (3NF):   zero duplicate update bugs
Denormalized copy:  fast reads, needs sync logic
```

## Quick check

@use checklist
@background plain

- [x] Default clean checked
- [ ] Copy wisely checked
- [ ] Sync safely checked

## Keep it **simple**

@use punch

```caption
Store facts once up to 3NF, then selectively copy hot display fields when joins truly bottleneck.

Keep writes consistent without killing read performance

#normalizationvsdenormalization #3nf #sql
```
