---
app: md2image
version: 1
title: One-Page System Design Doc Template
sizes: carousel
theme: dark
accent: "#d7af1d"
background: dots
font: mono
---

# One-Page System Design Doc **Template**

@use title
@label SystemDesign

Align your team on goals, trade-offs, and risks before coding

## Key takeaways

@use cards
@background plain

- :file-text: Write early: Cheap to change text, costly to rewrite code
- :activity: State non-goals: Stops scope creep during review
- :check: Keep living: Link final ADRs right inside the repo

## Quick reference

@use code

```text
1. Problem & goals (plus non-goals)
2. Proposed design + simple diagram
3. Alternatives considered & why rejected
4. Failure modes, security & rollback plan
```

## Action checklist

@use checklist
@background plain

- [x] Write early checked
- [ ] State non-goals checked
- [ ] Keep living checked

## Save this **SystemDesign** note

@use title
@background field

Align your team on goals, trade-offs, and risks before coding

@button Bookmark for later

```caption
Short crisp RFC layout developers actually finish reading and reviewing.

Align your team on goals, trade-offs, and risks before coding

#rfcdesigndoc #adr #systemdesign
```
