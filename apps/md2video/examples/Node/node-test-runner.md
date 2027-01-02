---
app: md2video
version: 1
title: Use the Built-In node:test Runner
format: tall
theme: dark
accent: "#e63786"
transition: fade
voice: am_michael
music: none
---

# Use the Built-In node:test Runner

@use title

Run fast unit tests with zero Jest config overhead

@say Leverage node --test and node:assert/strict for lightweight libraries, CLIs, and backend services.

## Why it matters

@use cards

- :tag: Instant startup: Zero transform plugin bloat
- :database: Mocking built in: Includes timers and module mocks
- :server: CI friendly: Supports tap and spec reporters

@say Instant startup, Zero transform plugin bloat
@say Mocking built in, Includes timers and module mocks
@say CI friendly, Supports tap and spec reporters

## Quick snippet

@use code

```ts
import test from "node:test";
import assert from "node:assert/strict";
test("adds", () => assert.equal(1 + 2, 3));
```

@say Leverage node --test and node:assert/strict for lightweight libraries, CLIs, and backend services.

## The takeaway

@use words

Run fast unit tests with zero Jest config overhead

@say Keep use the built-in node:test runner simple, repeatable, and verified in CI.
