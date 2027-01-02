---
app: md2image
version: 1
title: Disable Buttons While Mutations Are Pending
sizes: carousel, slide
theme: dark
accent: "#e9b749"
background: glow
font: bold
---

# Disable Buttons While Mutations Are **Pending**

@use title
@label React

Stop impatient users from clicking Pay or Submit twice

## Copy-paste pattern

@use code
@background plain

```tsx
<button type="submit" disabled={isPending}>
  {isPending ? "Saving..." : "Save"}
</button>
```

## Three things to remember

@use cards

- :check: Both sides: UI prevents clicks; API guarantees safety
- :circle-check: Clear feedback: Show spinner/label during request
- :layers: Re-enable error: Always clear busy state on failure

## Before you ship

@use checklist
@background plain

- [x] Both sides checked
- [ ] Clear feedback checked
- [ ] Re-enable error checked

## Save this **React** note

@use title
@background field

Stop impatient users from clicking Pay or Submit twice

@button Bookmark for later

```caption
Track isPending state on async submits and pair with backend idempotency keys.

Stop impatient users from clicking Pay or Submit twice

#doublesubmit #ispending #reactux
```
