---
app: md2image
version: 1
title: Test Failure Paths, Not Just Happy Paths
sizes: carousel, blog
theme: dark
accent: "#d96145"
background: plain
font: bold
---

# Test Failure Paths, Not Just Happy **Paths**

@use title
@label Testing

Force timeouts, 500s, and invalid JSON in automated tests

## Copy-paste pattern

@use code
@background dots

```text
Simulate: DB down | upstream timeout | 429 limit | bad JSON
Verify:   clean fallback | bounded retry | alert logged
```

## Three things to remember

@use cards

- :clock: Calm outages: Resilience proven before real incidents
- :refresh-cw: Avoid leaks: Assert response omits internal traces
- :eye: Fast stub: Trigger easily with MSW or fault injection

## Before you ship

@use checklist
@background dots

- [x] Calm outages checked
- [ ] Avoid leaks checked
- [ ] Fast stub checked

## Save this **Testing** note

@use title
@background field

Force timeouts, 500s, and invalid JSON in automated tests

@button Bookmark for later

```caption
Verify users see clear recovery UI and servers never leak stack traces when dependencies fail.

Force timeouts, 500s, and invalid JSON in automated tests

#errorpathtesting #resilience
```
