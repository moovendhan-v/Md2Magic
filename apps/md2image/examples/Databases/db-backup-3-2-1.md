---
app: md2image
version: 1
title: The 3-2-1 Database Backup Rule
sizes: carousel, slide
theme: light
accent: "#80169c"
background: plain
font: clean
---

# The 3-2-1 Database Backup **Rule**

@use title
@label Databases

Protect against accidental drops, region outages, and ransomware

## Copy-paste pattern

@use code
@background dots

```text
3 copies of critical data
2 different storage tiers/media
1 off-site or immutable copy (Object Lock)
```

## Three things to remember

@use cards

- :save: Automate daily: Never rely on manual laptop dumps
- :file-text: Test restore: Schedule monthly throwaway restore drills
- :activity: Separate IAM: Lock backups in isolated AWS account

## Before you ship

@use checklist
@background dots

- [x] Automate daily checked
- [ ] Test restore checked
- [ ] Separate IAM checked

## Save this **Databases** note

@use title
@background field

Protect against accidental drops, region outages, and ransomware

@button Bookmark for later

```caption
Keep three copies across two storage types with one isolated off-site or immutable copy.

Protect against accidental drops, region outages, and ransomware

#321backup #immutablebackup #dr
```
