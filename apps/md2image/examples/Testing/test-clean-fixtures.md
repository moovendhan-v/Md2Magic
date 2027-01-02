---
app: md2image
version: 1
title: Build Readable Test Data with Factory Functions
sizes: linkedin, carousel
theme: light
accent: "#9a2374"
background: paper
font: clean
---

# Build Readable Test Data with Factory **Functions**

@use title
@label Testing

Stop pasting 40-line JSON fixtures into every test file

## Copy-paste pattern

@use code
@background plain

```ts
const user = makeUser({ role: "admin" });
```

## Three things to remember

@use cards

- :circle-check: Instant focus: Readers spot what matters immediately
- :layers: Easy schema change: Add new required field in one factory
- :gauge: Zero copy-paste: Replaces giant shared brittle fixtures

## Before you ship

@use checklist
@background plain

- [x] Instant focus checked
- [ ] Easy schema change checked
- [ ] Zero copy-paste checked

## Save this **Testing** note

@use title
@background field

Stop pasting 40-line JSON fixtures into every test file

@button Bookmark for later

```caption
Create makeUser(overrides) helpers so each test highlights only the fields relevant to its rule.

Stop pasting 40-line JSON fixtures into every test file

#testfactory #cleanfixtures
```
