---
app: md2image
version: 1
title: Avoid Copying Props into Local State
sizes: carousel, blog
theme: light
accent: "#9c1630"
background: plain
font: clean
---

# Avoid Copying Props into Local **State**

@use title
@label React

Keep single source of truth instead of syncing props with effects

## Copy-paste pattern

@use code
@background dots

```tsx
// Reset editor cleanly when switching selected user:
<ProfileForm key={user.id} initial={user} />
```

## Three things to remember

@use cards

- :save: Zero stale form: Key reset beats complex useEffect sync
- :file-text: Clear ownership: One place holds truth
- :activity: Tiny code: Deletes fragile sync listeners

## Before you ship

@use checklist
@background dots

- [x] Zero stale form checked
- [ ] Clear ownership checked
- [ ] Tiny code checked

## Save this **React** note

@use title
@background field

Keep single source of truth instead of syncing props with effects

@button Bookmark for later

```caption
If a parent owns the value, read it directly — or pass a key prop to reset drafts cleanly.

Keep single source of truth instead of syncing props with effects

#resetwithkey #reactpropstate
```
