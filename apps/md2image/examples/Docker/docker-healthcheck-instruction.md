---
app: md2image
version: 1
title: Write Lightweight Dockerfile HEALTHCHECKs
sizes: instagram, linkedin
theme: light
accent: "#1c31b5"
background: gradient
font: narrow
---

# Write Lightweight Dockerfile **HEALTHCHECKs**

@use title
@label Docker

Avoid curl bloat by using built-in node or python probes

## Key takeaways

@use cards
@background plain

- :server: Zero extra pkg: Skip installing curl in minimal images
- :network: Fast timeout: Fail quickly if event loop hangs
- :save: Start period: Add --start-period=10s for slow boots

## Quick reference

@use code

```dockerfile
HEALTHCHECK --interval=30s --timeout=3s \
  CMD node -e "fetch('http://127.0.0.1:3000/livez').then(r=>process.exit(r.ok?0:1))"
```

## Action checklist

@use checklist
@background plain

- [x] Zero extra pkg checked
- [ ] Fast timeout checked
- [ ] Start period checked

## Save this **Docker** note

@use title
@background field

Avoid curl bloat by using built-in node or python probes

@button Bookmark for later

```caption
Add a fast self-contained healthcheck that hits /readyz with zero extra OS tools installed.

Avoid curl bloat by using built-in node or python probes

#dockerfilehealthcheck #minimalprobe
```
