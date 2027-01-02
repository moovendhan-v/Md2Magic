---
app: md2image
version: 1
title: Manage Local vs Prod Env Vars Cleanly
sizes: carousel, blog
theme: dark
accent: "#222ed3"
background: dots
font: mono
---

# Manage Local vs Prod Env Vars **Cleanly**

@use title
@label Node

Commit .env.example, gitignore .env, inject prod via vault

## Copy-paste pattern

@use code
@background plain

```text
.env.example -> committed (empty keys + comments)
.env.local   -> gitignored developer secrets
Prod runtime -> Secrets Manager / Worker Secrets
```

## Three things to remember

@use cards

- :file-text: No secrets git: Double check git status before push
- :activity: Validate schema: Parse once with Zod at startup
- :check: Document every: Note format & default in .env.example

## Before you ship

@use checklist
@background plain

- [x] No secrets git checked
- [ ] Validate schema checked
- [ ] Document every checked

## Save this **Node** note

@use title
@background field

Commit .env.example, gitignore .env, inject prod via vault

@button Bookmark for later

```caption
Separate configuration clearly across local laptops, CI runners, and cloud containers.

Commit .env.example, gitignore .env, inject prod via vault

#envexample #nodeenvhygiene
```
