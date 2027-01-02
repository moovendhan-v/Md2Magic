---
app: md2image
version: 1
title: Prevent Zip Slip Path Escapes on Extract
sizes: square, linkedin
theme: dark
accent: "#6054de"
background: glow
font: mono
---

# Prevent Zip Slip Path Escapes on **Extract**

@use title
@label Security

Validate every archive entry path before writing to disk

## Step by step

@use steps
@background plain

1. Common bug: Malicious ../../.ssh/authorized_keys
2. Check symlinks: Skip unexpected symlink entries
3. Stream caps: Guard against tiny 1MB -> 10GB zip bombs

## At a glance

@use code

```text
Check 1: resolved path starts with targetDir + sep
Check 2: cap total extracted bytes (zip bomb guard)
```

## Quick check

@use checklist
@background plain

- [x] Common bug checked
- [ ] Check symlinks checked
- [ ] Stream caps checked

## Keep it **simple**

@use punch

```caption
Reject zip entries containing ../ or absolute paths and enforce max uncompressed size limits.

Validate every archive entry path before writing to disk

#zipslip #zipbomb #uploadsecurity
```
