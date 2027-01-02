---
app: md2video
version: 1
title: Clean Package Caches in One Layer
format: wide
theme: dark
accent: "#d03ad9"
transition: wipe
voice: af_heart
music: none
---

# Clean Package Caches in One Layer

@use title

Stop deleted temp files from bloating Docker layers

@say Chain apt-get install and cache cleanup inside a single RUN instruction so junk never commits.

## Key points to watch

@use cards

- :server: Layer immutability: Deleting in next RUN saves zero bytes
- :network: No recommends: Skip optional docs and extras
- :save: Fewer layers: Cleaner, smaller images

@say Layer immutability, Deleting in next RUN saves zero bytes
@say No recommends, Skip optional docs and extras
@say Fewer layers, Cleaner, smaller images

## Practical example

@use code

```dockerfile
RUN apt-get update && apt-get install -y --no-install-recommends curl \
  && rm -rf /var/lib/apt/lists/*
```

@say Stop deleted temp files from bloating Docker layers

## Rollout checklist

@use checklist

- [x] Layer immutability verified in staging
- [ ] No recommends verified in staging
- [ ] Fewer layers verified in staging

@say Confirm layer immutability and no recommends before shipping.
