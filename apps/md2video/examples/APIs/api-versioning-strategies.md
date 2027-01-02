---
app: md2video
version: 1
title: URL vs Header API Versioning
format: wide
theme: dark
accent: "#a7c62f"
transition: wipe
voice: am_michael
music: none
---

# URL vs Header API Versioning

@use title

Pick a simple API versioning scheme clients understand

@say Compare path versioning (/v1), header versioning, and additive evolvable contracts.

## Key points to watch

@use cards

- :circle-check: Path wins default: Easy to route, log, and test
- :layers: Avoid frequent v2: Prefer backward-compatible changes
- :gauge: Version only breaks: Never bump just for new features

@say Path wins default, Easy to route, log, and test
@say Avoid frequent v2, Prefer backward-compatible changes
@say Version only breaks, Never bump just for new features

## Practical example

@use code

```text
Path:   /v1/orders   (clear, cacheable, browser-friendly)
Header: Accept: application/vnd.app.v2+json
```

@say Pick a simple API versioning scheme clients understand

## Rollout checklist

@use checklist

- [x] Path wins default verified in staging
- [ ] Avoid frequent v2 verified in staging
- [ ] Version only breaks verified in staging

@say Confirm path wins default and avoid frequent v2 before shipping.
