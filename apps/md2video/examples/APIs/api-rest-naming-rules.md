---
app: md2video
version: 1
title: Clean REST Resource URL Naming
format: square
theme: dark
accent: "#64e052"
transition: slide
voice: am_michael
music: none
---

# Clean REST Resource URL Naming

@use title

Use plural nouns and HTTP verbs, never action URLs

@say Keep endpoint paths consistent so developers guess your API accurately without reading every doc.

## Practical example

@use code

```text
Good: GET /v1/orders/42/items
Bad:  GET /v1/getOrderItemsByOrderId?id=42
```

@say Use plural nouns and HTTP verbs, never action URLs

## Step by step

@use steps

1. Plural nouns: Baseline current behavior first.
2. Nested shallow: Make the smallest safe change.
3. Kebab-case: Monitor after rollout.

@say Start by checking plural nouns.
@say Apply nested shallow carefully.
@say Finish with kebab-case and watch metrics.

## Remember this

@use cards

- :gauge: Plural nouns: /users, /orders, /invoices
- :clock: Nested shallow: Keep URLs max two levels deep
- :refresh-cw: Kebab-case: Stick to lowercase hyphenated words

@say Plural nouns, /users, /orders, /invoices
@say Nested shallow, Keep URLs max two levels deep
@say Kebab-case, Stick to lowercase hyphenated words
