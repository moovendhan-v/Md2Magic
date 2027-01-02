---
app: md2video
version: 1
title: Scan Images for CVEs Before Push
format: tall
theme: light
accent: "#b9aa22"
transition: zoom
voice: bm_george
music: none
---

# Scan Images for CVEs Before Push

@use title

Catch vulnerable packages locally with Docker Scout

@say Inspect image layers and base OS packages for known CVEs before pushing to production registries.

## Why it matters

@use cards

- :layers: Shift left: Catch fixes before code review finishes
- :gauge: Base upgrade: Often resolves dozens of CVEs at once
- :clock: CI gate: Fail builds on fixable critical issues

@say Shift left, Catch fixes before code review finishes
@say Base upgrade, Often resolves dozens of CVEs at once
@say CI gate, Fail builds on fixable critical issues

## Quick snippet

@use terminal

```console
$ docker scout quickview api:slim
```

@say Inspect image layers and base OS packages for known CVEs before pushing to production registries.

## The takeaway

@use words

Catch vulnerable packages locally with Docker Scout

@say Keep scan images for cves before push simple, repeatable, and verified in CI.
