---
app: md2image
version: 1
title: BIGINT vs UUIDv4 vs UUIDv7 vs ULID
sizes: github, blog
theme: dark
accent: "#3fb0d5"
background: grid
font: mono
---

# BIGINT vs UUIDv4 vs UUIDv7 vs **ULID**

@use title
@label Databases

Pick primary keys balancing security, sorting, and index speed

## Key takeaways

@use cards
@background plain

- :eye: Hide internals: Pair BIGINT PK with public random slug
- :tag: Use UUIDv7: Best default for distributed public IDs
- :database: Never email PK: Emails change and carry PII

## Quick reference

@use code

```text
BIGINT: fastest, tiny, leaks rough row count
UUIDv4: opaque, random B-tree scatter
UUIDv7: opaque, chronological, B-tree friendly
```

## Action checklist

@use checklist
@background plain

- [x] Hide internals checked
- [ ] Use UUIDv7 checked
- [ ] Never email PK checked

## Save this **Databases** note

@use title
@background field

Pick primary keys balancing security, sorting, and index speed

@button Bookmark for later

```caption
Compare sequential IDs, random UUIDs, and time-ordered IDs for modern web backends.

Pick primary keys balancing security, sorting, and index speed

#primarykeychoice #uuidv7 #bigint
```
