---
app: md2video
version: 1
title: Structure Tests with Arrange, Act, Assert
format: tall
theme: light
accent: "#9a2384"
transition: fade
voice: bf_emma
music: none
---

# Structure Tests with Arrange, Act, Assert

@use title

Make failing tests readable in five seconds flat

@say Separate setup, execution, and assertions with blank lines so reviewers spot intent instantly.

## Why it matters

@use cards

- :clock: One behavior: Keep each test focused on one rule
- :refresh-cw: Fast triage: Clear section shows what broke
- :eye: Readable names: Describe behavior, not method name

@say One behavior, Keep each test focused on one rule
@say Fast triage, Clear section shows what broke
@say Readable names, Describe behavior, not method name

## Quick snippet

@use code

```ts
// Arrange
const cart = makeCart([{ cents: 500 }]);
// Act
const total = checkout(cart);
// Assert
expect(total).toBe(500);
```

@say Separate setup, execution, and assertions with blank lines so reviewers spot intent instantly.

## The takeaway

@use words

Make failing tests readable in five seconds flat

@say Keep structure tests with arrange, act, assert simple, repeatable, and verified in CI.
