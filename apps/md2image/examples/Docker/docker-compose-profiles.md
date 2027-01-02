---
app: md2image
version: 1
title: Toggle Optional Services with Compose Profiles
sizes: carousel, slide
theme: light
accent: "#3db71a"
background: gradient
font: clean
---

# Toggle Optional Services with Compose **Profiles**

@use title
@label Docker

Skip heavy monitoring stacks until you actually need them

## Copy-paste pattern

@use code
@background plain

```yaml
services:
  mailpit:
    image: axllent/mailpit
    profiles: ["mail"]
```

## Three things to remember

@use cards

- :server: Fast laptops: Boot only core API + DB by default
- :network: On demand: Run docker compose --profile mail up
- :save: Clean file: One compose YAML serves whole team

## Before you ship

@use checklist
@background plain

- [x] Fast laptops checked
- [ ] On demand checked
- [ ] Clean file checked

## Save this **Docker** note

@use title
@background field

Skip heavy monitoring stacks until you actually need them

@button Bookmark for later

```caption
Tag optional Grafana, mailhog, or seed services under profiles so default compose up stays fast.

Skip heavy monitoring stacks until you actually need them

#dockercomposeprofiles #localdev
```
