---
app: md2image
version: 1
title: Keep PR Test Suites Under 5 Minutes
sizes: github, blog
theme: light
accent: "#1d952f"
background: plain
font: clean
---

# Keep PR Test Suites Under 5 **Minutes**

@use title
@label Testing

Fast tests encourage small PRs and calm deployments

## Key takeaways

@use cards
@background dots

- :save: Fail fast: Cheap lint runs before expensive Docker
- :file-text: Cache heavy: Key browsers and deps on lockfile hash
- :activity: Drop dead: Delete duplicate redundant E2E specs

## Quick reference

@use code

```text
0-30s: lint + typecheck
30-90s: parallel unit + integration
2-5m:   sharded critical-path E2E
```

## Action checklist

@use checklist
@background dots

- [x] Fail fast checked
- [ ] Cache heavy checked
- [ ] Drop dead checked

## Save this **Testing** note

@use title
@background field

Fast tests encourage small PRs and calm deployments

@button Bookmark for later

```caption
Layer parallel unit checks first, cache dependencies, and shard slow E2E suites.

Fast tests encourage small PRs and calm deployments

#fastcitests #feedbackloop
```
