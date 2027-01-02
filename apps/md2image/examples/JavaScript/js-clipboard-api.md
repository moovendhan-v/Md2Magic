---
app: md2image
version: 1
title: Copy Text Safely with navigator.clipboard
sizes: carousel, blog
theme: light
accent: "#8fbb2a"
background: corner
font: clean
---

# Copy Text Safely with **navigator.clipboard**

@use title
@label JavaScript

Handle permissions and user feedback cleanly in browsers

## Copy-paste pattern

@use code
@background plain

```js
await navigator.clipboard.writeText(url);
```

## Three things to remember

@use cards

- :gauge: HTTPS required: Works on https:// and localhost
- :clock: User gesture: Call inside click handler directly
- :refresh-cw: Fallback UX: Catch rejection and show selectable text

## Before you ship

@use checklist
@background plain

- [x] HTTPS required checked
- [ ] User gesture checked
- [ ] Fallback UX checked

## Save this **JavaScript** note

@use title
@background field

Handle permissions and user feedback cleanly in browsers

@button Bookmark for later

```caption
Use the async Clipboard API on button clicks and show brief copied confirmation.

Handle permissions and user feedback cleanly in browsers

#clipboardapi #ux #javascript
```
