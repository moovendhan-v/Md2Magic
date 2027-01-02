---
app: md2image
version: 1
title: Clean Function Params with Destructuring
sizes: instagram, linkedin
theme: dark
accent: "#d71d4a"
background: dots
font: mono
---

# Clean Function Params with **Destructuring**

@use title
@label JavaScript

Pass named options objects with clear default values

## Key takeaways

@use cards
@background plain

- :file-text: Self-documenting: Call sites explain every argument
- :activity: Order free: Add new optional params without breaks
- :check: Safe empty: Add = {} so missing arg never throws

## Quick reference

@use code

```diff
-createUser("Ada", true, false, 30);
+createUser({ name: "Ada", active: true, days: 30 });
```

## Action checklist

@use checklist
@background plain

- [x] Self-documenting checked
- [ ] Order free checked
- [ ] Safe empty checked

## Save this **JavaScript** note

@use title
@background field

Pass named options objects with clear default values

@button Bookmark for later

```caption
Replace confusing positional booleans with readable destructured option bags.

Pass named options objects with clear default values

#destructuring #optionsobject #js
```
