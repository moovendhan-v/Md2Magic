---
app: md2image
version: 1
title: HTTP 2xx Success Codes You Actually Need
sizes: carousel, blog
theme: dark
accent: "#3aee85"
background: gradient
font: mono
---

# HTTP 2xx Success Codes You Actually **Need**

@use title
@label APIs

Stop sending 200 OK for creations, deletes, and async jobs

## Copy-paste pattern

@use code
@background plain

```text
200 OK:         read or sync update returned body
201 Created:    new resource + Location header
202 Accepted:   queued async job (poll URL)
204 No Content: delete/update with empty body
```

## Three things to remember

@use cards

- :layers: Clear semantics: SDKs interpret 204 without JSON parse
- :gauge: Async honesty: Never hold sockets waiting on exports
- :clock: Consistent API: Pick one convention across routes

## Before you ship

@use checklist
@background plain

- [x] Clear semantics checked
- [ ] Async honesty checked
- [ ] Consistent API checked

## Save this **APIs** note

@use title
@background field

Stop sending 200 OK for creations, deletes, and async jobs

@button Bookmark for later

```caption
Use 200, 201, 202, and 204 accurately so clients immediately understand what happened.

Stop sending 200 OK for creations, deletes, and async jobs

#http200201202204 #restapi
```
