---
app: md2image
version: 1
title: How to Read an EXPLAIN Plan in 60 Seconds
sizes: carousel, blog
theme: dark
accent: "#ab37e6"
background: plain
font: bold
---

# How to Read an EXPLAIN Plan in 60 **Seconds**

@use title
@label Databases

Spot Seq Scan, Sort, Hash Join, and Nested Loop fast

## Copy-paste pattern

@use code
@background dots

```text
Seq Scan + Filter (many removed) -> consider index
Sort (external merge Disk)       -> raise work_mem or index
Rows est=10 vs actual=50000      -> run ANALYZE
```

## Three things to remember

@use cards

- :clock: Bottom-up: Innermost nodes execute first
- :refresh-cw: Actual rows: Check loop count x rows together
- :eye: Save baseline: Compare before and after changes

## Before you ship

@use checklist
@background dots

- [x] Bottom-up checked
- [ ] Actual rows checked
- [ ] Save baseline checked

## Save this **Databases** note

@use title
@background field

Spot Seq Scan, Sort, Hash Join, and Nested Loop fast

@button Bookmark for later

```caption
Read query plans bottom-up and compare estimated versus actual row counts first.

Spot Seq Scan, Sort, Hash Join, and Nested Loop fast

#explainplanguide #seqscan #analyze
```
