---
app: md2video
version: 1
title: Run Docker Containers as Non-Root
format: tall
theme: light
accent: "#891f79"
transition: fade
voice: bf_emma
music: none
---

# Run Docker Containers as Non-Root

@use title

Limit container escape blast radius with USER directive

@say Create or reuse an unprivileged user inside every Dockerfile instead of defaulting to UID 0.

## Why it matters

@use cards

- :network: Least privilege: Blocks writes to system paths
- :save: UID match: Use numeric UID for Kubernetes checks
- :file-text: Node built-in: Reuse existing USER node on official images

@say Least privilege, Blocks writes to system paths
@say UID match, Use numeric UID for Kubernetes checks
@say Node built-in, Reuse existing USER node on official images

## Quick snippet

@use code

```dockerfile
RUN addgroup -S app && adduser -S app -G app
USER app
```

@say Create or reuse an unprivileged user inside every Dockerfile instead of defaulting to UID 0.

## The takeaway

@use words

Limit container escape blast radius with USER directive

@say Keep run docker containers as non-root simple, repeatable, and verified in CI.
