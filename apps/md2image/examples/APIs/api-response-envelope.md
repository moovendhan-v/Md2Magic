---
app: md2image
version: 1
title: Keep JSON Responses Flat and Predictable
sizes: linkedin, carousel
theme: dark
accent: "#148be1"
background: dots
font: mono
---

# Keep JSON Responses Flat and **Predictable**

@use title
@label APIs

Avoid nesting data.result.payload.items four levels deep

## Copy-paste pattern

@use code
@background plain

```json
// Single: { "id": "ord_42", "status": "paid" }
// List:   { "data": [...], "hasMore": true }
```

## Three things to remember

@use cards

- :file-text: Consistent keys: Pick camelCase or snake_case globally
- :activity: No mystery wrap: Skip redundant { success: true } on 200
- :check: Typed easily: Maps straight to TS interfaces

## Before you ship

@use checklist
@background plain

- [x] Consistent keys checked
- [ ] No mystery wrap checked
- [ ] Typed easily checked

## Save this **APIs** note

@use title
@background field

Avoid nesting data.result.payload.items four levels deep

@button Bookmark for later

```caption
Return clear top-level resources for single items and { data, page } for lists.

Avoid nesting data.result.payload.items four levels deep

#jsonresponseshape #apienvelope
```
