---
app: md2image
version: 1
title: Stub vs Mock vs Fake vs Spy Cheat Sheet
sizes: story, instagram
theme: dark
accent: "#de213c"
background: corner
font: bold
---

# Stub vs Mock vs Fake vs Spy Cheat **Sheet**

@use title
@label Testing

Stop confusing test doubles during code reviews

## Step by step

@use steps
@background plain

1. Prefer fakes: Less coupled to internal refactors
2. Mock edges: Only double slow/external services
3. Keep real: Test pure domain code directly

## At a glance

@use code

```text
Stub: returns canned data
Fake: lightweight working impl (in-memory repo)
Spy:  records calls without altering behavior
Mock: pre-programmed call expectations
```

## Quick check

@use checklist
@background plain

- [x] Prefer fakes checked
- [ ] Mock edges checked
- [ ] Keep real checked

## Keep it **simple**

@use punch

```caption
Use simple fakes and stubs for state; reserve spies/mocks for verifying critical side-effect calls.

Stop confusing test doubles during code reviews

#stubvsmockvsfakevsspy #testing
```
