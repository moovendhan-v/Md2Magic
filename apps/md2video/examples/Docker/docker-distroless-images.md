---
app: md2video
version: 1
title: Ship Distroless Production Images
format: wide
theme: dark
accent: "#e34576"
transition: wipe
voice: am_michael
music: none
---

# Ship Distroless Production Images

@use title

Remove shells and package managers from containers

@say Run compiled apps on Google Distroless base images to shrink size and eliminate shell exploits.

## Key points to watch

@use cards

- :refresh-cw: No shell: Attackers cannot run /bin/sh or curl
- :eye: Tiny CVEs: Dramatically fewer OS packages to patch
- :tag: Debug safely: Use kubectl debug or separate dev tag

@say No shell, Attackers cannot run /bin/sh or curl
@say Tiny CVEs, Dramatically fewer OS packages to patch
@say Debug safely, Use kubectl debug or separate dev tag

## Practical example

@use code

```dockerfile
FROM gcr.io/distroless/nodejs22-debian12
COPY --from=build /app/dist /app/dist
CMD ["/app/dist/server.js"]
```

@say Remove shells and package managers from containers

## Rollout checklist

@use checklist

- [x] No shell verified in staging
- [ ] Tiny CVEs verified in staging
- [ ] Debug safely verified in staging

@say Confirm no shell and tiny cves before shipping.
