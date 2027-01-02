---
app: md2image
version: 1
title: Stop Committing Build Trash with .gitignore
sizes: carousel, blog
theme: light
accent: "#a26411"
background: plain
font: narrow
---

# Stop Committing Build Trash with **.gitignore**

@use title
@label Linux

Clean global ignores for .DS_Store, IDE folders, and .env

## Copy-paste pattern

@use code
@background dots

```text
.env*
node_modules/
dist/
*.log
.DS_Store
```

## Three things to remember

@use cards

- :save: Already tracked? Run git rm --cached file (keeps local)
- :file-text: Global setup: git config --global core.excludesfile
- :activity: Keep .env.example: Negate with !.env.example

## Before you ship

@use checklist
@background dots

- [x] Already tracked? Run git rm --cached file (keeps local) checked
- [ ] Global setup checked
- [ ] Keep .env.example checked

## Save this **Linux** note

@use title
@background field

Clean global ignores for .DS_Store, IDE folders, and .env

@button Bookmark for later

```caption
Keep project ignores focused on build outputs and move personal editor files to global gitignore.

Clean global ignores for .DS_Store, IDE folders, and .env

#gitignore #gitrmcached
```
