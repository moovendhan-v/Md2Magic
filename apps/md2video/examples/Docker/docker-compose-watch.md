---
app: md2video
version: 1
title: Fast Local Dev with Compose Watch
format: tall
theme: light
accent: "#126eab"
transition: push
voice: bm_george
music: none
---

# Fast Local Dev with Compose Watch

@use title

Sync code edits and auto-rebuild dependencies

@say Use Docker Compose watch mode to hot-reload source files without rebuilding the whole image.

## Why it matters

@use cards

- :clock: Sync action: Mirrors edits into running container
- :refresh-cw: Rebuild trigger: Watches package.json changes
- :eye: Clean workflow: Zero manual compose restart loops

@say Sync action, Mirrors edits into running container
@say Rebuild trigger, Watches package.json changes
@say Clean workflow, Zero manual compose restart loops

## Quick snippet

@use code

```yaml
develop:
  watch:
    - action: sync
      path: ./src
      target: /app/src
```

@say Use Docker Compose watch mode to hot-reload source files without rebuilding the whole image.

## The takeaway

@use words

Sync code edits and auto-rebuild dependencies

@say Keep fast local dev with compose watch simple, repeatable, and verified in CI.
