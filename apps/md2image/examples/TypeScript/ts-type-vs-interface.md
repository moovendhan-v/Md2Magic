---
app: md2image
version: 1
title: type vs interface in TypeScript
sizes: github, blog
theme: dark
accent: "#be43e5"
background: gradient
font: mono
---

# type vs interface in **TypeScript**

@use title
@label TypeScript

Pick one convention and know the two real differences

## Key takeaways

@use cards
@background plain

- :layers: Pick consistent: Most teams use type or interface uniformly
- :gauge: Public libs: interface gives slightly cleaner errors
- :clock: Unions always: Only type can express A | B

## Quick reference

@use code

```text
interface: extendable shapes, declaration merging
type:      unions, intersections, tuples, mapped types
```

## Action checklist

@use checklist
@background plain

- [x] Pick consistent checked
- [ ] Public libs checked
- [ ] Unions always checked

## Save this **TypeScript** note

@use title
@background field

Pick one convention and know the two real differences

@button Bookmark for later

```caption
Use interface for extendable object contracts and type for unions, tuples, and mapped helpers.

Pick one convention and know the two real differences

#typescripttypevsinterface
```
