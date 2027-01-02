---
app: md2image
version: 1
title: Stop Losing Precision on 64-Bit Integer IDs
sizes: github, blog
theme: dark
accent: "#2ea6d1"
background: corner
font: mono
---

# Stop Losing Precision on 64-Bit Integer **IDs**

@use title
@label JavaScript

Why JSON numbers corrupt Snowflake and Twitter-style IDs

## Key takeaways

@use cards
@background plain

- :network: Silent rounding: Last digits flip without throwing
- :save: BigInt math: Use 123n for local arithmetic
- :file-text: String on wire: Standard JSON has no native BigInt

## Quick reference

@use code

```text
Number.MAX_SAFE_INTEGER === 9007199254740991
Always send 64-bit DB / Snowflake IDs as JSON strings!
```

## Action checklist

@use checklist
@background plain

- [x] Silent rounding checked
- [ ] BigInt math checked
- [ ] String on wire checked

## Save this **JavaScript** note

@use title
@background field

Why JSON numbers corrupt Snowflake and Twitter-style IDs

@button Bookmark for later

```caption
JavaScript Number loses precision past 2^53 - 1 — serialize huge 64-bit IDs as strings.

Why JSON numbers corrupt Snowflake and Twitter-style IDs

#maxsafeinteger #bigint #jsonidbug
```
