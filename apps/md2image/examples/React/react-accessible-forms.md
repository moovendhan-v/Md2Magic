---
app: md2image
version: 1
title: Five Accessibility Checks for React Forms
sizes: carousel, slide
theme: light
accent: "#271fa8"
background: dots
font: narrow
---

# Five Accessibility Checks for React **Forms**

@use title
@label React

Connect labels, mark errors, keep focus visible, support Enter

## Copy-paste pattern

@use code
@background plain

```text
[x] Every input has a linked <label htmlFor>
[x] Errors tied via aria-describedby
[x] Submit uses real <button type="submit">
[x] Enter submits cleanly without clicking
```

## Three things to remember

@use cards

- :refresh-cw: Auto test: Run axe-core in Playwright E2E
- :eye: Free UX: Labels expand clickable hit targets on mobile
- :tag: Clear focus: Never strip focus rings on inputs

## Before you ship

@use checklist
@background plain

- [x] Auto test checked
- [ ] Free UX checked
- [ ] Clear focus checked

## Save this **React** note

@use title
@background field

Connect labels, mark errors, keep focus visible, support Enter

@button Bookmark for later

```caption
Make every form work effortlessly with keyboard navigation and screen readers.

Connect labels, mark errors, keep focus visible, support Enter

#reactformaccessibility #a11y
```
