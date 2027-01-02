---
app: md2image
version: 1
title: Debug Failing E2E Runs with Playwright Traces
sizes: github, blog
theme: dark
accent: "#bb31e3"
background: grid
font: mono
---

# Debug Failing E2E Runs with Playwright **Traces**

@use title
@label Testing

Inspect DOM snapshots, network calls, and console logs post-mortem

## Key takeaways

@use cards
@background plain

- :eye: Zero guess: See exact DOM right before click failed
- :tag: Network view: Inspect API 500 body directly
- :database: Low storage: Skip traces for passing tests

## Quick reference

@use code

```ts
use: { trace: "on-first-retry", screenshot: "only-on-failure" }
```

## Action checklist

@use checklist
@background plain

- [x] Zero guess checked
- [ ] Network view checked
- [ ] Low storage checked

## Save this **Testing** note

@use title
@background field

Inspect DOM snapshots, network calls, and console logs post-mortem

@button Bookmark for later

```caption
Save trace zips automatically on first retry so CI failures replay visually on your laptop.

Inspect DOM snapshots, network calls, and console logs post-mortem

#playwrighttrace #cidebugging
```
