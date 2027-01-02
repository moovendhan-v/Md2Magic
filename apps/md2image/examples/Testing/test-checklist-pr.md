---
app: md2image
version: 1
title: Developer Self-Test Checklist Before Opening PR
sizes: carousel
theme: light
accent: "#bb164f"
background: gradient
font: clean
---

# Developer Self-Test Checklist Before Opening **PR**

@use title
@label Testing

Five minutes locally saves three days of review ping-pong

## Key takeaways

@use cards
@background plain

- :server: Faster merges: Reviewers focus on design, not typos
- :network: Fewer reverts: Catches obvious misses early
- :save: Shows craft: Clear PR notes build team trust

## Quick reference

@use code

```text
[x] New logic + edge cases covered by tests
[x] Lint, typecheck, and affected suite pass
[x] Verified error and empty states manually
[x] Diff reviewed — zero stray logs or debug files
```

## Action checklist

@use checklist
@background plain

- [x] Faster merges checked
- [ ] Fewer reverts checked
- [ ] Shows craft checked

## Save this **Testing** note

@use title
@background field

Five minutes locally saves three days of review ping-pong

@button Bookmark for later

```caption
Run focused tests, inspect your diff, verify edge cases, and test the happy path by hand.

Five minutes locally saves three days of review ping-pong

#prselftestchecklist #developer
```
