---
app: md2video
version: 1
title: Find What Is Listening on Port 3000
format: tall
theme: dark
accent: "#e42577"
transition: fade
voice: am_michael
music: none
---

# Find What Is Listening on Port 3000

@use title

Replace deprecated netstat with fast ss commands

@say Use ss -tulpn to spot bound ports, owning PIDs, and stray dev servers in milliseconds.

## Why it matters

@use cards

- :save: Modern netstat: Preinstalled on almost every distro
- :file-text: Shows PID: -p prints exact process holding socket
- :activity: Quick kill: Inspect before stopping PID cleanly

@say Modern netstat, Preinstalled on almost every distro
@say Shows PID, -p prints exact process holding socket
@say Quick kill, Inspect before stopping PID cleanly

## Quick snippet

@use terminal

```console
$ ss -tulpn | grep :3000
```

@say Use ss -tulpn to spot bound ports, owning PIDs, and stray dev servers in milliseconds.

## The takeaway

@use words

Replace deprecated netstat with fast ss commands

@say Keep find what is listening on port 3000 simple, repeatable, and verified in CI.
