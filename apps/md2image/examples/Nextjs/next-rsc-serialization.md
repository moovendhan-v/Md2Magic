---
app: md2image
version: 1
title: What Props Can Cross the Server-Client Boundary
sizes: carousel
theme: light
accent: "#269a18"
background: plain
font: narrow
---

# What Props Can Cross the Server-Client **Boundary**

@use title
@label Nextjs

Avoid passing functions, classes, or Date surprises to Client

## Key takeaways

@use cards
@background dots

- :save: Smaller wire: Pass only fields the client renders
- :file-text: Strip secrets: Never pass full DB user rows with hash
- :activity: DTO pattern: Pick safe public fields on server

## Quick reference

@use code

```text
OK:   string, number, boolean, plain objects, arrays, JSX
FAIL: functions, class instances, DB clients, Maps
```

## Action checklist

@use checklist
@background dots

- [x] Smaller wire checked
- [ ] Strip secrets checked
- [ ] DTO pattern checked

## Save this **Nextjs** note

@use title
@background field

Avoid passing functions, classes, or Date surprises to Client

@button Bookmark for later

```caption
Keep props passed into 'use client' components plain serializable JSON primitives and arrays.

Avoid passing functions, classes, or Date surprises to Client

#rscserialization #nextjsprops
```
