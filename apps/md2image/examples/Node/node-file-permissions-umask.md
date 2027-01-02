---
app: md2image
version: 1
title: Check Temp File Hygiene in Node Services
sizes: github, blog
theme: light
accent: "#af239b"
background: gradient
font: clean
---

# Check Temp File Hygiene in Node **Services**

@use title
@label Node

Use fs.mkdtemp for safe isolated temporary directories

## Key takeaways

@use cards
@background plain

- :server: No clashes: Parallel requests never overwrite temp files
- :network: Always clean: Delete inside finally to avoid disk full
- :save: Safe perms: mkdtemp creates owner-only 0700 folder

## Quick reference

@use code

```js
const dir = await fs.mkdtemp(path.join(os.tmpdir(), "job-"));
try { /* work */ } finally { await fs.rm(dir, { recursive: true, force: true }); }
```

## Action checklist

@use checklist
@background plain

- [x] No clashes checked
- [ ] Always clean checked
- [ ] Safe perms checked

## Save this **Node** note

@use title
@background field

Use fs.mkdtemp for safe isolated temporary directories

@button Bookmark for later

```caption
Never write predictable shared filenames inside /tmp — create unique random temp folders and clean up.

Use fs.mkdtemp for safe isolated temporary directories

#mkdtemp #tempfilesecurity #node
```
