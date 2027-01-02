---
app: md2image
version: 1
title: Avoid Blind {...props} Spreading
sizes: github, blog
theme: dark
accent: "#61e43a"
background: plain
font: mono
---

# Avoid Blind {...props} **Spreading**

@use title
@label React

Keep component APIs explicit and stop invalid DOM attrs

## Key takeaways

@use cards
@background dots

- :clock: Easier grep: Reviewers trace exact props passed
- :refresh-cw: Smaller bugs: Stops unexpected onClick overrides
- :eye: Clean primitives: Fine in shadcn/Radix wrappers

## Quick reference

@use code

```text
Good: <Button onClick={save} disabled={busy}>Save</Button>
Risk: <div {...apiResponse} /> (leaks invalid HTML attrs)
```

## Action checklist

@use checklist
@background dots

- [x] Easier grep checked
- [ ] Smaller bugs checked
- [ ] Clean primitives checked

## Save this **React** note

@use title
@background field

Keep component APIs explicit and stop invalid DOM attrs

@button Bookmark for later

```caption
Forward only known props on app components; reserve careful rest spreading for thin UI primitives.

Keep component APIs explicit and stop invalid DOM attrs

#reactpropspreading #cleancode
```
