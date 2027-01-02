---
app: md2image
version: 1
title: Combine Timeout + Cancel Signals with AbortSignal.any
sizes: carousel
theme: light
accent: "#1188d4"
background: corner
font: narrow
---

# Combine Timeout + Cancel Signals with **AbortSignal.any**

@use title
@label Node

Cancel fetches on either user cancel OR hard timeout

## Key takeaways

@use cards
@background plain

- :gauge: No timer leak: Built-in cleanup when request finishes
- :clock: Two triggers: User abort or upstream SLA timeout
- :refresh-cw: Clean Node 20+: Zero custom setTimeout boilerplate

## Quick reference

@use code

```js
const signal = AbortSignal.any([
  reqController.signal,
  AbortSignal.timeout(3000),
]);
```

## Action checklist

@use checklist
@background plain

- [x] No timer leak checked
- [ ] Two triggers checked
- [ ] Clean Node 20+ checked

## Save this **Node** note

@use title
@background field

Cancel fetches on either user cancel OR hard timeout

@button Bookmark for later

```caption
Use modern AbortSignal.any to merge multiple cancellation sources in one line.

Cancel fetches on either user cancel OR hard timeout

#abortsignalany #nodetimeout
```
