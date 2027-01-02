---
app: md2image
version: 1
title: Understand Hard Links vs Symbolic Links
sizes: linkedin, carousel
theme: dark
accent: "#e4255e"
background: paper
font: bold
---

# Understand Hard Links vs Symbolic **Links**

@use title
@label Linux

Create safe config pointers with ln -s and absolute paths

## Copy-paste pattern

@use terminal
@background plain

```console
$ ln -s /opt/releases/v2 /opt/current
```

## Three things to remember

@use cards

- :database: Atomic swap: Switch app symlink cleanly on deploy
- :server: Check broken: Broken symlink turns red in ls -l
- :network: Absolute path: Relative symlinks resolve from link dir

## Before you ship

@use checklist
@background plain

- [x] Atomic swap checked
- [ ] Check broken checked
- [ ] Absolute path checked

## Save this **Linux** note

@use title
@background field

Create safe config pointers with ln -s and absolute paths

@button Bookmark for later

```caption
Use symbolic links for switching versions or dotfiles; know what breaks when targets move.

Create safe config pointers with ln -s and absolute paths

#symlinkvshardlink #lns #linux
```
