---
app: md2image
version: 1
title: Partial Updates: JSON Merge Patch vs Patch Ops
sizes: github, blog
theme: dark
accent: "#dddd40"
background: plain
font: bold
---

# Partial Updates: JSON Merge Patch vs Patch **Ops**

@use title
@label APIs

Know how null means 'delete field' in PATCH requests

## Key takeaways

@use cards
@background dots

- :clock: Explicit null: Distinguishes omitted vs cleared field
- :refresh-cw: Keep simple: Merge Patch covers 95% of REST APIs
- :eye: Validate shape: Still check full resulting entity

## Quick reference

@use code

```json
// RFC 7396 Merge Patch
{ "bio": "Cloud eng", "nickname": null }
```

## Action checklist

@use checklist
@background dots

- [x] Explicit null checked
- [ ] Keep simple checked
- [ ] Validate shape checked

## Save this **APIs** note

@use title
@background field

Know how null means 'delete field' in PATCH requests

@button Bookmark for later

```caption
Define clear PATCH semantics so clients never accidentally erase optional fields.

Know how null means 'delete field' in PATCH requests

#httppatch #rfc7396 #jsonmergepatch
```
