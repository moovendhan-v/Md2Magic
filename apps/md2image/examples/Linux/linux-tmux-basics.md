---
app: md2image
version: 1
title: Survive Dropped SSH Sessions with tmux
sizes: carousel, blog
theme: dark
accent: "#474ee1"
background: gradient
font: mono
---

# Survive Dropped SSH Sessions with **tmux**

@use title
@label Linux

Keep long migrations and builds running safely on remote hosts

## Copy-paste pattern

@use code
@background plain

```text
tmux new -s ops      -> start named session
Ctrl+b then d        -> detach (keeps running!)
tmux attach -t ops   -> reconnect anytime
tmux ls              -> list active sessions
```

## Three things to remember

@use cards

- :layers: Zero heartbreak: Remote builds keep running offline
- :gauge: Split panes: Watch logs beside live command output
- :clock: Great for SSH: Essential for bastion maintenance

## Before you ship

@use checklist
@background plain

- [x] Zero heartbreak checked
- [ ] Split panes checked
- [ ] Great for SSH checked

## Save this **Linux** note

@use title
@background field

Keep long migrations and builds running safely on remote hosts

@button Bookmark for later

```caption
Four essential tmux commands so a flaky Wi-Fi blip never kills a running server job.

Keep long migrations and builds running safely on remote hosts

#tmuxbasics #sshsession #linux
```
