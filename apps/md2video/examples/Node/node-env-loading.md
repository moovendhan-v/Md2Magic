---
app: md2video
version: 1
title: Load .env Natively in Modern Node
format: square
theme: light
accent: "#11a2d4"
transition: cut
voice: bm_george
music: none
---

# Load .env Natively in Modern Node

@use title

Drop extra dotenv setup with node --env-file

@say Use built-in --env-file flag in Node 20.6+ for simpler local development scripts.

## Practical example

@use terminal

```console
$ node --env-file=.env.local dist/server.js
```

@say Drop extra dotenv setup with node --env-file

## Step by step

@use steps

1. Zero dep: Baseline current behavior first.
2. Dev only: Make the smallest safe change.
3. Validate boot: Monitor after rollout.

@say Start by checking zero dep.
@say Apply dev only carefully.
@say Finish with validate boot and watch metrics.

## Remember this

@use cards

- :eye: Zero dep: One fewer package in package.json
- :tag: Dev only: Inject real secrets from vault in production
- :database: Validate boot: Parse process.env through Zod immediately

@say Zero dep, One fewer package in package.json
@say Dev only, Inject real secrets from vault in production
@say Validate boot, Parse process.env through Zod immediately
