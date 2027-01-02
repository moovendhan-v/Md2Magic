---
app: md2image
version: 1
title: Write Helpful Component Error Fallbacks
sizes: instagram, linkedin
theme: light
accent: "#a63421"
background: dots
font: clean
---

# Write Helpful Component Error **Fallbacks**

@use title
@label React

Tell users what happened, offer retry, and give a ref code

## Key takeaways

@use cards
@background plain

- :refresh-cw: Contain blast: One broken chart keeps nav working
- :eye: Report silently: Send error details to Sentry
- :tag: Never dead-end: Give a clear link home or retry

## Quick reference

@use code

```text
Good fallback:
"Couldn't load invoices. Try again (ref: req_9a2)."
[Retry button]
```

## Action checklist

@use checklist
@background plain

- [x] Contain blast checked
- [ ] Report silently checked
- [ ] Never dead-end checked

## Save this **React** note

@use title
@background field

Tell users what happened, offer retry, and give a ref code

@button Bookmark for later

```caption
Never show raw JavaScript stack traces or generic empty boxes when a widget crashes.

Tell users what happened, offer retry, and give a ref code

#reacterrorfallbackux
```
