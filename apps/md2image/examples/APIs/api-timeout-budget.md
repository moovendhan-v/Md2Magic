---
app: md2image
version: 1
title: Layer Timeouts From Edge Down to Database
sizes: carousel, blog
theme: light
accent: "#46239a"
background: paper
font: clean
---

# Layer Timeouts From Edge Down to **Database**

@use title
@label APIs

Ensure inner timeouts finish strictly before outer timeouts

## Copy-paste pattern

@use code
@background plain

```text
CDN / Client: 10s
API Gateway:   8s
App Handler:   6s
DB Query:      4s  |  External HTTP: 3s
```

## Three things to remember

@use cards

- :circle-check: Fail clean: App returns structured 504 before gateway cuts
- :layers: Frees sockets: Stops orphaned DB queries running after 504
- :gauge: Budget left: Reserve room to serialize error reply

## Before you ship

@use checklist
@background plain

- [x] Fail clean checked
- [ ] Frees sockets checked
- [ ] Budget left checked

## Save this **APIs** note

@use title
@background field

Ensure inner timeouts finish strictly before outer timeouts

@button Bookmark for later

```caption
Prevent retry storms and wasted compute by cascading shorter deadlines down the stack.

Ensure inner timeouts finish strictly before outer timeouts

#timeoutbudget #cascadingtimeout #api
```
