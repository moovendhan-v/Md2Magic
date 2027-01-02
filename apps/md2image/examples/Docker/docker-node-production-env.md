---
app: md2image
version: 1
title: Always Set NODE_ENV=production in Runtime
sizes: linkedin, x
theme: light
accent: "#b320bc"
background: grid
font: clean
---

# Always Set NODE_ENV=production in **Runtime**

@use title
@label Docker

Disable dev warnings and extra debug stacks in prod images

## Step by step

@use steps
@background plain

1. Faster frameworks: Express/React skip dev overhead
2. Install first: Keep NODE_ENV unset in build stage
3. Prune dev deps: Run npm ci --omit=dev in runtime

## At a glance

@use code

```dockerfile
FROM node:22-alpine AS runtime
ENV NODE_ENV=production
COPY --from=build /app/dist ./dist
```

## Quick check

@use checklist
@background plain

- [x] Faster frameworks checked
- [ ] Install first checked
- [ ] Prune dev deps checked

## Keep it **simple**

@use punch

```caption
Set NODE_ENV=production only in the final runtime stage so build tools still install devDependencies.

Disable dev warnings and extra debug stacks in prod images

#nodeenvproduction #dockernodejs
```
