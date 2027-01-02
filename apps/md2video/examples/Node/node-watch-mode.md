---
app: md2video
version: 1
title: Hot Restart Dev Servers with --watch
format: square
theme: light
accent: "#af23ad"
transition: circle
voice: bf_emma
music: none
---

# Hot Restart Dev Servers with --watch

@use title

Replace nodemon for simple scripts using Node's --watch

@say Run node --watch during development to restart automatically whenever imported files change.

## Practical example

@use terminal

```console
$ node --watch src/server.js
```

@say Replace nodemon for simple scripts using Node's --watch

## Step by step

@use steps

1. Built in: Baseline current behavior first.
2. Smart reload: Make the smallest safe change.
3. Fast restart: Monitor after rollout.

@say Start by checking built in.
@say Apply smart reload carefully.
@say Finish with fast restart and watch metrics.

## Remember this

@use cards

- :file-text: Built in: Zero extra devDependency to maintain
- :activity: Smart reload: Tracks imported module graph automatically
- :check: Fast restart: Pairs smoothly with --env-file

@say Built in, Zero extra devDependency to maintain
@say Smart reload, Tracks imported module graph automatically
@say Fast restart, Pairs smoothly with --env-file
