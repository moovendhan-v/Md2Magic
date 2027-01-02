---
app: md2video
version: 1
title: Why Array Index Breaks React Keys
format: wide
theme: light
accent: "#9fad25"
transition: dip
voice: bm_george
music: none
---

# Why Array Index Breaks React Keys

@use title

Give dynamic list items stable IDs so state stays matched

@say Avoid using array index as key on lists that reorder, filter, or delete items.

## Key points to watch

@use cards

- :file-text: Buggy inputs: Typed text sticks to the wrong row
- :activity: Use unique ID: Database ID or stable key
- :check: Static only: Index is safe only on never-changing lists

@say Buggy inputs, Typed text sticks to the wrong row
@say Use unique ID, Database ID or stable key
@say Static only, Index is safe only on never-changing lists

## Practical example

@use diff

```diff
-items.map((item, i) => <Row key={i} item={item} />)
+items.map((item) => <Row key={item.id} item={item} />)
```

@say Give dynamic list items stable IDs so state stays matched

## Rollout checklist

@use checklist

- [x] Buggy inputs verified in staging
- [ ] Use unique ID verified in staging
- [ ] Static only verified in staging

@say Confirm buggy inputs and use unique id before shipping.
