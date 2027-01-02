---
app: md2video
version: 1
title: Hide Internals with package.json exports
format: wide
theme: light
accent: "#d21490"
transition: wipe
voice: bf_emma
music: none
---

# Hide Internals with package.json exports

@use title

Expose only your public entrypoints in Node packages

@say Define an exports map so consumers cannot import private src files you plan to refactor.

## Key points to watch

@use cards

- :eye: Clean boundary: Refactor unexported files freely
- :tag: Dual ready: Support import and require cleanly
- :database: Blocks leaks: Node throws on unlisted deep paths

@say Clean boundary, Refactor unexported files freely
@say Dual ready, Support import and require cleanly
@say Blocks leaks, Node throws on unlisted deep paths

## Practical example

@use code

```json
"exports": {
  ".": "./dist/index.js",
  "./utils": "./dist/utils.js"
}
```

@say Expose only your public entrypoints in Node packages

## Rollout checklist

@use checklist

- [x] Clean boundary verified in staging
- [ ] Dual ready verified in staging
- [ ] Blocks leaks verified in staging

@say Confirm clean boundary and dual ready before shipping.
