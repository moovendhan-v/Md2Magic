---
app: md2image
version: 1
title: Why You Never pip install into System Python
sizes: instagram, linkedin
theme: dark
accent: "#40dd44"
background: plain
font: bold
---

# Why You Never pip install into System **Python**

@use title
@label Python

Isolate project dependencies cleanly with venv or uv

## Key takeaways

@use cards
@background dots

- :clock: Clean upgrades: Delete .venv and recreate anytime
- :refresh-cw: Commit locks: Freeze exact transitive versions
- :eye: Modern fast: Try uv venv && uv sync

## Quick reference

@use terminal

```console
$ python3 -m venv .venv
$ source .venv/bin/activate
```

## Action checklist

@use checklist
@background dots

- [x] Clean upgrades checked
- [ ] Commit locks checked
- [ ] Modern fast checked

## Save this **Python** note

@use title
@background field

Isolate project dependencies cleanly with venv or uv

@button Bookmark for later

```caption
Separate packages per repo so upgrading one app never breaks another tool on your laptop.

Isolate project dependencies cleanly with venv or uv

#pythonvenv #pipisolation #uv
```
