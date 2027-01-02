---
app: md2image
version: 1
title: Order your Dockerfile for instant cache hits
sizes: carousel
theme: dark
accent: "#0369a1"
background: grid
font: mono
---

# Order your **Dockerfile**<br>for instant cache hits

@use title
@label Docker

One reordered line saves minutes on every build

## Cache-hostile vs cache-friendly

@use versus
@background plain

### Breaks cache every edit

- COPY . . first
- RUN npm ci after COPY . .
- Reinstalls on 1-line tweak

### Reuses dependency layer

- COPY package*.json ./ first
- RUN npm ci cached
- COPY . . right before build

## Put volatile files last

@use code

```dockerfile Dockerfile
FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY tsconfig.json src/ ./
RUN npm run build
```

## Speed rules to keep

@use cards

- :file-text: Add .dockerignore: Skip .git, dist, and local node_modules
- :layers: Use BuildKit cache mounts: Persist npm/pip cache across rebuilds
- :check: Pin base image digests: Prevent surprise rebuild drift

## Build hygiene checklist

@use checklist
@background plain

- [x] Lockfile copied before source code
- [x] .dockerignore excludes secrets and .git
- [ ] Combine chained apt-get commands with cleanup

## Keep volatile lines **at the bottom**

@use title
@background field

Once one layer changes, every instruction below it rebuilds from scratch.

@button Save this Docker tip

```caption
Docker caches each instruction layer sequentially. Copy package manifests and install dependencies BEFORE copying your source tree so small code edits rebuild in seconds instead of minutes.

#docker #devops #containers #ci
```
