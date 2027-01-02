---
app: md2video
version: 1
title: Balance the Testing Pyramid
format: wide
theme: dark
accent: "#97ea3e"
transition: dip
voice: af_heart
music: none
---

# Balance the Testing Pyramid

@use title

Run many fast unit tests and fewer brittle E2E tests

@say Keep business logic in fast unit tests, DB/API checks in integration tests, critical flows in E2E.

## Key points to watch

@use cards

- :refresh-cw: Fast CI: Developers trust and run quick suites
- :eye: Real DB confidence: Test SQL against real Postgres
- :tag: Skip ice-cream cone: Avoid slow flaky E2E-only suites

@say Fast CI, Developers trust and run quick suites
@say Real DB confidence, Test SQL against real Postgres
@say Skip ice-cream cone, Avoid slow flaky E2E-only suites

## Practical example

@use code

```text
Unit:        fast, cheap, focused (most tests)
Integration: real DB/API contracts
E2E:         critical revenue & auth paths
```

@say Run many fast unit tests and fewer brittle E2E tests

## Rollout checklist

@use checklist

- [x] Fast CI verified in staging
- [ ] Real DB confidence verified in staging
- [ ] Skip ice-cream cone verified in staging

@say Confirm fast ci and real db confidence before shipping.
