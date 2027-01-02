---
app: md2video
version: 1
title: docker exec vs docker attach
format: square
theme: light
accent: "#a91461"
transition: cut
voice: bf_emma
music: none
---

# docker exec vs docker attach

@use title

Inspect running containers without killing PID 1

@say Always use docker exec to open a debugging shell; docker attach hijacks the main process stream.

## Practical example

@use terminal

```console
$ docker exec -it api sh
```

@say Inspect running containers without killing PID 1

## Step by step

@use steps

1. exec is safe: Baseline current behavior first.
2. attach trap: Make the smallest safe change.
3. Logs view: Monitor after rollout.

@say Start by checking exec is safe.
@say Apply attach trap carefully.
@say Finish with logs view and watch metrics.

## Remember this

@use cards

- :clock: exec is safe: Ctrl+C exits only your shell
- :refresh-cw: attach trap: Ctrl+C sends SIGINT to the app
- :eye: Logs view: Use docker logs -f to tail output

@say exec is safe, Ctrl+C exits only your shell
@say attach trap, Ctrl+C sends SIGINT to the app
@say Logs view, Use docker logs -f to tail output
