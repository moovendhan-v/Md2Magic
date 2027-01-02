---
app: md2image
version: 1
title: Handle Accept and Content-Type Strictly
sizes: github, blog
theme: light
accent: "#1758c4"
background: grid
font: clean
---

# Handle Accept and Content-Type **Strictly**

@use title
@label APIs

Reject unexpected payloads cleanly with 415 and 406

## Key takeaways

@use cards
@background plain

- :activity: CSRF bonus: Blocking form-encoded stops simple form posts
- :check: Explicit JSON: Always reply application/json; charset=utf-8
- :circle-check: UTF-8 default: Handle international names safely

## Quick reference

@use code

```text
415 Unsupported Media Type: caller sent wrong Content-Type
406 Not Acceptable:         caller asked unsupported Accept
```

## Action checklist

@use checklist
@background plain

- [x] CSRF bonus checked
- [ ] Explicit JSON checked
- [ ] UTF-8 default checked

## Save this **APIs** note

@use title
@background field

Reject unexpected payloads cleanly with 415 and 406

@button Bookmark for later

```caption
Check Content-Type on POST/PUT endpoints to stop CSRF form-encoded tricks hitting JSON handlers.

Reject unexpected payloads cleanly with 415 and 406

#415 #406 #contenttype #rest
```
