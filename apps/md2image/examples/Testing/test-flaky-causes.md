---
app: md2image
version: 1
title: Top 5 Causes of Flaky CI Tests
sizes: linkedin, carousel
theme: dark
accent: "#2ee5ad"
background: grid
font: bold
---

# Top 5 Causes of Flaky CI **Tests**

@use title
@label Testing

Stop blindly adding retries — kill the real root cause

## Copy-paste pattern

@use code
@background plain

```text
1. Fixed sleep(500) instead of waiting on state
2. Real clock / midnight timezone drift
3. Shared rows colliding across parallel tests
4. Live third-party HTTP calls
5. Hidden test execution order dependency
```

## Three things to remember

@use cards

- :eye: Quarantine rare: Track flaky rate openly in CI
- :tag: Repro loop: Run test --repeat-each=20 locally
- :database: Zero blind retry: Retries hide real timing races

## Before you ship

@use checklist
@background plain

- [x] Quarantine rare checked
- [ ] Repro loop checked
- [ ] Zero blind retry checked

## Save this **Testing** note

@use title
@background field

Stop blindly adding retries — kill the real root cause

@button Bookmark for later

```caption
Quick checklist covering fixed sleeps, shared DB rows, real clocks, network calls, and order coupling.

Stop blindly adding retries — kill the real root cause

#flakytests #cicauses #testing
```
