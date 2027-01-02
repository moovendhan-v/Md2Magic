---
app: md2image
version: 1
title: Find & Clean Old Files Safely with find
sizes: carousel
theme: light
accent: "#0d619c"
background: glow
font: narrow
---

# Find & Clean Old Files Safely with **find**

@use title
@label Linux

Preview matches first before ever appending -delete

## Key takeaways

@use cards
@background plain

- :tag: Always -print: Inspect exact targets before delete
- :database: Safe spaces: Use -exec ... {} + or xargs -0
- :server: Limit depth: Pass -maxdepth 2 to keep fast

## Quick reference

@use terminal

```console
$ find /var/log/app -name "*.log" -mtime +30 -print
# After verifying list, replace -print with -delete
```

## Action checklist

@use checklist
@background plain

- [x] Always -print checked
- [ ] Safe spaces checked
- [ ] Limit depth checked

## Save this **Linux** note

@use title
@background field

Preview matches first before ever appending -delete

@button Bookmark for later

```caption
Use find with -mtime and -name to clean logs or artifacts predictably.

Preview matches first before ever appending -delete

#linuxfinddelete #mtime #cleanup
```
