---
app: md2image
version: 1
title: Two Golden Rules of React Hooks
sizes: carousel
theme: dark
accent: "#d02825"
background: dots
font: bold
---

# Two Golden Rules of React **Hooks**

@use title
@label React

Never call hooks inside loops, conditions, or nested functions

## Key takeaways

@use cards
@background plain

- :file-text: Why it matters: React tracks state purely by call order
- :activity: Catch automatically: Enable react-hooks/rules-of-hooks ESLint
- :check: Custom hooks too: Always prefix reusable hooks with use

## Quick reference

@use code

```text
Good: const [open, setOpen] = useState(false); // top level
Bad:  if (ready) { const [x] = useState(0); }   // breaks order!
```

## Action checklist

@use checklist
@background plain

- [x] Why it matters checked
- [ ] Catch automatically checked
- [ ] Custom hooks too checked

## Save this **React** note

@use title
@background field

Never call hooks inside loops, conditions, or nested functions

@button Bookmark for later

```caption
Call hooks strictly at the top level of React functions so hook slot order stays identical every render.

Never call hooks inside loops, conditions, or nested functions

#rulesofhooks #reacteslint
```
