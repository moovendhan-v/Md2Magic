---
app: md2image
version: 1
title: Prevent Full Disk Outages on Amazon RDS
sizes: github, blog
theme: light
accent: "#4b0fb8"
background: dots
font: narrow
---

# Prevent Full Disk Outages on Amazon **RDS**

@use title
@label AWS

Turn on storage autoscaling and keep free-space alarms

## Key takeaways

@use cards
@background plain

- :refresh-cw: Shrink trap: RDS storage only grows, never shrinks
- :eye: FreeSpace alarm: Alert before hitting 20% remaining
- :tag: Check bloat: Fix runaway temp files or WAL growth

## Quick reference

@use code

```hcl
allocated_storage     = 50
max_allocated_storage = 200
```

## Action checklist

@use checklist
@background plain

- [x] Shrink trap checked
- [ ] FreeSpace alarm checked
- [ ] Check bloat checked

## Save this **AWS** note

@use title
@background field

Turn on storage autoscaling and keep free-space alarms

@button Bookmark for later

```caption
Set max_allocated_storage thoughtfully so unexpected log spikes never put RDS into storage-full halt.

Turn on storage autoscaling and keep free-space alarms

#rdsstorageautoscaling #diskfull #aws
```
