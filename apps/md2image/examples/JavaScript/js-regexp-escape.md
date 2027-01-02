---
app: md2image
version: 1
title: Escape Dynamic Strings Before new RegExp()
sizes: square, linkedin
theme: dark
accent: "#3cd520"
background: dots
font: bold
---

# Escape Dynamic Strings Before new **RegExp()**

@use title
@label JavaScript

Stop user dots, brackets, or plus signs breaking search regex

## Step by step

@use steps
@background plain

1. Faster & safer: Plain includes() beats dynamic regex
2. Always escape: Use RegExp.escape() when supported
3. Bound length: Cap query input length cleanly

## At a glance

@use code

```text
Simple substring search? Use text.toLowerCase().includes(q)
Avoids regex bugs AND ReDoS spikes!
```

## Quick check

@use checklist
@background plain

- [x] Faster & safer checked
- [ ] Always escape checked
- [ ] Bound length checked

## Keep it **simple**

@use punch

```caption
Never pass unescaped user text straight into new RegExp(q) — escape metacharacters or use includes().

Stop user dots, brackets, or plus signs breaking search regex

#regexpescape #includes #jssecurity
```
