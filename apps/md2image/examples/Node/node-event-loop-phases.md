---
app: md2image
version: 1
title: Node.js Event Loop Phases Visual Map
sizes: story, instagram
theme: dark
accent: "#357de9"
background: plain
font: mono
---

# Node.js Event Loop Phases Visual **Map**

@use title
@label Node

See timers, poll I/O, check, and microtasks in one frame

## Step by step

@use steps
@background dots

1. Single thread: One slow sync loop blocks ALL users
2. I/O parallel: Libuv offloads fs/DNS to thread pool
3. Never starve: Avoid recursive process.nextTick loops

## At a glance

@use code

```text
Sync call stack -> nextTick -> Promises (microtasks)
-> Timers (setTimeout) -> I/O Poll -> Check (setImmediate)
```

## Quick check

@use checklist
@background dots

- [x] Single thread checked
- [ ] I/O parallel checked
- [ ] Never starve checked

## Keep it **simple**

@use punch

```caption
Understand where setTimeout, fs I/O, setImmediate, and Promises execute on every tick.

See timers, poll I/O, check, and microtasks in one frame

#nodeeventloopphases #libuv #nexttick
```
