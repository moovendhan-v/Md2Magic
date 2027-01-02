---
app: md2image
version: 1
title: Tagged Templates Prevent Unsafe Interpolation
sizes: carousel
theme: dark
accent: "#8deb33"
background: plain
font: bold
---

# Tagged Templates Prevent Unsafe **Interpolation**

@use title
@label JavaScript

How SQL libraries like sql`` safely parameterize values

## Key takeaways

@use cards
@background dots

- :clock: Zero SQLi: Static template parts stay distinct from input
- :refresh-cw: CSS & HTML too: Powers lit-html, styled, and gql
- :eye: Learn once: Recognize safe vs unsafe raw strings

## Quick reference

@use code

```js
sql`SELECT * FROM users WHERE id = ${id}`
// Separates SQL text from bound param [id]!
```

## Action checklist

@use checklist
@background dots

- [x] Zero SQLi checked
- [ ] CSS & HTML too checked
- [ ] Learn once checked

## Save this **JavaScript** note

@use title
@background field

How SQL libraries like sql`` safely parameterize values

@button Bookmark for later

```caption
Tagged template functions receive static strings and values separately — never blind concat.

How SQL libraries like sql`` safely parameterize values

#taggedtemplateliteral #js
```
