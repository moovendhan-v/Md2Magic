---
app: md2image
version: 1
title: Rollback vs Roll Forward During an Outage
sizes: instagram, linkedin
theme: light
accent: "#1c7b8d"
background: glow
font: clean
---

# Rollback vs Roll Forward During an **Outage**

@use title
@label DevOps

Default to fast rollback first — debug calmly afterwards

## Key takeaways

@use cards
@background plain

- :tag: Keep compatible: Rollback works when DB stays additive
- :database: Feature flags: Kill switch toggles even faster
- :server: Zero ego: Rolling back is senior engineering

## Quick reference

@use code

```text
Impact now -> rollback to last healthy build FAST
Then: reproduce calmly, write failing test, roll forward
```

## Action checklist

@use checklist
@background plain

- [x] Keep compatible checked
- [ ] Feature flags checked
- [ ] Zero ego checked

## Save this **DevOps** note

@use title
@background field

Default to fast rollback first — debug calmly afterwards

@button Bookmark for later

```caption
When users are impacted right now, restore the last known healthy version before chasing the bug.

Default to fast rollback first — debug calmly afterwards

#rollbackvsrollforward #incident
```
