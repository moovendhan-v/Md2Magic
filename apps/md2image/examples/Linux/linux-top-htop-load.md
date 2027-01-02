---
app: md2image
version: 1
title: Read Linux Load Average Correctly
sizes: carousel, slide
theme: light
accent: "#9419ae"
background: dots
font: clean
---

# Read Linux Load Average **Correctly**

@use title
@label Linux

Know why load 4.0 is busy on 1 core and calm on 8 cores

## Copy-paste pattern

@use code
@background plain

```text
Load 4.0 on 1 core  -> heavily overloaded (queueing!)
Load 4.0 on 8 cores -> 50% capacity (comfortable)
```

## Three things to remember

@use cards

- :refresh-cw: I/O counts: Linux load includes waiting disk/network
- :eye: Check nproc: Always divide load by CPU count
- :tag: Better view: Use htop or btop for live color breakdown

## Before you ship

@use checklist
@background plain

- [x] I/O counts checked
- [ ] Check nproc checked
- [ ] Better view checked

## Save this **Linux** note

@use title
@background field

Know why load 4.0 is busy on 1 core and calm on 8 cores

@button Bookmark for later

```caption
Compare 1/5/15-minute load averages strictly against total CPU cores (`nproc`).

Know why load 4.0 is busy on 1 core and calm on 8 cores

#linuxloadaverage #nproc #htop
```
