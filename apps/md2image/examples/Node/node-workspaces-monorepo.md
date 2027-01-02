---
app: md2image
version: 1
title: Share Code Cleanly with npm Workspaces
sizes: carousel, slide
theme: dark
accent: "#8eeb14"
background: corner
font: mono
---

# Share Code Cleanly with npm **Workspaces**

@use title
@label Node

Link packages, web, and server inside one Node repo

## Copy-paste pattern

@use code
@background plain

```json
{ "workspaces": ["apps/*", "packages/*"] }
```

## Three things to remember

@use cards

- :network: Atomic PRs: Change API + client type in one commit
- :save: Single install: Shared hoisted lockfile across apps
- :file-text: Zero publish lag: Edit shared lib and see instant reload

## Before you ship

@use checklist
@background plain

- [x] Atomic PRs checked
- [ ] Single install checked
- [ ] Zero publish lag checked

## Save this **Node** note

@use title
@background field

Link packages, web, and server inside one Node repo

@button Bookmark for later

```caption
Keep shared validation schemas, types, and UI primitives inside a single workspace monorepo.

Link packages, web, and server inside one Node repo

#npmworkspaces #monorepo #node
```
