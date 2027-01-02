---
app: md2video
version: 1
title: Alpine vs Debian Slim Base Images
format: tall
theme: dark
accent: "#69e147"
transition: fade
voice: af_heart
music: none
---

# Alpine vs Debian Slim Base Images

@use title

Choose the right trade-off between size and compatibility

@say Know when musl-based Alpine shines and when glibc-based Debian Slim prevents subtle Python bugs.

## Why it matters

@use cards

- :refresh-cw: Alpine: Tiny footprint, uses musl libc
- :eye: Debian slim: Better wheel compatibility for Python
- :tag: Benchmark both: Pick the smallest reliable image

@say Alpine, Tiny footprint, uses musl libc
@say Debian slim, Better wheel compatibility for Python
@say Benchmark both, Pick the smallest reliable image

## Quick snippet

@use terminal

```console
$ docker images | grep -E "alpine|slim"
```

@say Know when musl-based Alpine shines and when glibc-based Debian Slim prevents subtle Python bugs.

## The takeaway

@use words

Choose the right trade-off between size and compatibility

@say Keep alpine vs debian slim base images simple, repeatable, and verified in CI.
