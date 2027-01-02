---
app: md2video
version: 1
title: Promote One Artifact Dev to Prod
format: tall
theme: dark
accent: "#d3dc56"
transition: fade
voice: am_michael
music: none
---

# Promote One Artifact Dev to Prod

@use title

Never rebuild separate binaries for staging and production

@say Build once, tag by immutable commit SHA, test in staging, and promote the exact same image to prod.

## Why it matters

@use cards

- :gauge: Zero drift: What passed QA is byte-identical in prod
- :clock: Fast rollbacks: Previous digest sits ready in registry
- :refresh-cw: External config: Inject env vars at deploy time

@say Zero drift, What passed QA is byte-identical in prod
@say Fast rollbacks, Previous digest sits ready in registry
@say External config, Inject env vars at deploy time

## Quick snippet

@use code

```text
Build SHA -> test staging -> promote same digest -> prod
```

@say Build once, tag by immutable commit SHA, test in staging, and promote the exact same image to prod.

## The takeaway

@use words

Never rebuild separate binaries for staging and production

@say Keep promote one artifact dev to prod simple, repeatable, and verified in CI.
