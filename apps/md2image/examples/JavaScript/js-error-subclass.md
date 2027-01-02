---
app: md2image
version: 1
title: Create Custom Error Classes Cleanly
sizes: instagram, linkedin
theme: dark
accent: "#df49dd"
background: gradient
font: bold
---

# Create Custom Error Classes **Cleanly**

@use title
@label JavaScript

Attach status codes and machine codes cleanly on Errors

## Key takeaways

@use cards
@background plain

- :layers: Structured logs: Log code cleanly without parsing text
- :gauge: Consistent API: Global handler maps status directly
- :clock: Keep cause: Forward original error via { cause }

## Quick reference

@use code

```js
class AppError extends Error {
  constructor(msg, code, status = 400) {
    super(msg); this.code = code; this.status = status;
  }
}
```

## Action checklist

@use checklist
@background plain

- [x] Structured logs checked
- [ ] Consistent API checked
- [ ] Keep cause checked

## Save this **JavaScript** note

@use title
@background field

Attach status codes and machine codes cleanly on Errors

@button Bookmark for later

```caption
Extend native Error so instanceof checks, stack traces, and loggers all keep working.

Attach status codes and machine codes cleanly on Errors

#customerrorclass #javascript
```
