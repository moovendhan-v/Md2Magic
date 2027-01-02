---
app: md2video
version: 1
title: Sync Backups Safely with rsync --dry-run
format: tall
theme: light
accent: "#2abb47"
transition: fade
voice: bf_emma
music: none
---

# Sync Backups Safely with rsync --dry-run

@use title

Preview every file copy or delete before touching production

@say Use rsync -avh --dry-run with trailing slashes checked carefully before executing real syncs.

## Why it matters

@use cards

- :eye: Always -n first: Dry-run prevents wiping wrong dir
- :tag: Trailing slash: ./src/ copies contents, ./src copies folder
- :database: Archive mode: -a preserves perms, links, timestamps

@say Always -n first, Dry-run prevents wiping wrong dir
@say Trailing slash, ./src/ copies contents, ./src copies folder
@say Archive mode, -a preserves perms, links, timestamps

## Quick snippet

@use terminal

```console
$ rsync -avhn --delete ./build/ /var/www/app/
```

@say Use rsync -avh --dry-run with trailing slashes checked carefully before executing real syncs.

## The takeaway

@use words

Preview every file copy or delete before touching production

@say Keep sync backups safely with rsync --dry-run simple, repeatable, and verified in CI.
