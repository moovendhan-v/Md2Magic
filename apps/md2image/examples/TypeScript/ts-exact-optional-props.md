---
app: md2image
version: 1
title: Catch Explicit undefined with exactOptionalPropertyTypes
sizes: story, instagram
theme: dark
accent: "#d629c6"
background: corner
font: mono
---

# Catch Explicit undefined with **exactOptionalPropertyTypes**

@use title
@label TypeScript

Distinguish omitted keys from keys explicitly set to undefined

## Step by step

@use steps
@background plain

1. Patch safe: Cleanly model partial API updates
2. Gradual roll: Fix mismatches module by module
3. Strictness win: Matches real JSON serialization

## At a glance

@use code

```text
Default TS:  { bio?: string } allows { bio: undefined }
Exact flag:  omitted != explicitly undefined
```

## Quick check

@use checklist
@background plain

- [x] Patch safe checked
- [ ] Gradual roll checked
- [ ] Strictness win checked

## Keep it **simple**

@use punch

```caption
Prevent sneaky PATCH bugs where { bio: undefined } overwrites existing values unintentionally.

Distinguish omitted keys from keys explicitly set to undefined

#exactoptionalpropertytypes #ts
```
