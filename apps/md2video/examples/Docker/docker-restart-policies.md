---
app: md2video
version: 1
title: Choose Docker Restart Policies
format: tall
theme: dark
accent: "#257fe4"
transition: zoom
voice: am_michael
music: none
---

# Choose Docker Restart Policies

@use title

Know when to use no, on-failure, or unless-stopped

@say Set explicit restart policies on standalone containers so crashes recover without infinite loops.

## Why it matters

@use cards

- :save: no: Good for one-off CLI and migration runs
- :file-text: on-failure:3: Stops retry loops on bad config
- :activity: unless-stopped: Respects intentional manual stops

@say no, Good for one-off CLI and migration runs
@say on-failure,3, Stops retry loops on bad config
@say unless-stopped, Respects intentional manual stops

## Quick snippet

@use terminal

```console
$ docker run --restart=unless-stopped api:prod
```

@say Set explicit restart policies on standalone containers so crashes recover without infinite loops.

## The takeaway

@use words

Know when to use no, on-failure, or unless-stopped

@say Keep choose docker restart policies simple, repeatable, and verified in CI.
