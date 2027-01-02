---
app: md2video
version: 1
title: Shrink Docker images with multi-stage builds
format: tall
theme: dark
accent: "#2496ed"
transition: push
voice: am_michael
music: none
---

# Shrink your Docker image

@use title

Leave compilers and build caches out of production

@say Single-stage Docker images ship compilers, dev dependencies, and cached files straight to production. Multi-stage builds leave them behind.

## Why image size matters

@use number

**10x** smaller runtime images are common

@say Moving from a full SDK base image to a slim runtime image routinely cuts size by an order of magnitude, speeding up pulls and shrinking the attack surface.

## Split build and runtime

@use diff

```diff Dockerfile
-FROM node:22
+FROM node:22 AS build
 WORKDIR /app
 COPY package*.json ./
-RUN npm install
+RUN npm ci
 COPY . .
 RUN npm run build
+
+FROM node:22-alpine AS runtime
+WORKDIR /app
+COPY --from=build /app/dist ./dist
+COPY --from=build /app/node_modules ./node_modules
+USER node
+CMD ["node", "dist/server.js"]
```

@say First, install dependencies and compile inside a builder stage.
@say Then copy only the compiled output into a fresh minimal runtime stage, and run as a non-root user.

## Compare typical footprints

@use bars

| Stage | MB |
| --- | --- |
| Full Node image | 1100 |
| Build artifacts only | 180 |
| Slim Alpine runtime | 110 |

@say A full build image carries over a gigabyte of tooling you never run.
@say Keeping only production dependencies and compiled files brings the image way down.

## Verify the final image

@use terminal

```console
$ docker build -t api:slim .
$ docker images api:slim
REPOSITORY   TAG    SIZE
api          slim   110MB
$ docker run --rm api:slim whoami
node
```

@say Build the image and inspect its size locally.
@say Run whoami inside the container to confirm it runs without root privileges.

## Production checklist

@use checklist

- [x] Pin base image tags
- [x] Use .dockerignore for .git and node_modules
- [ ] Drop devDependencies before final copy
- [ ] Run as a non-root user

@say Add a dockerignore file so local caches never slow down builds.
@say Prune development packages and run the process as a restricted user before shipping.
