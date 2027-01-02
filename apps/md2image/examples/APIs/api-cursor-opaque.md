---
app: md2image
version: 1
title: Keep API Cursors Opaque to Clients
sizes: carousel, blog
theme: light
accent: "#971c91"
background: plain
font: narrow
---

# Keep API Cursors Opaque to **Clients**

@use title
@label APIs

Change internal sort keys later without breaking SDKs

## Copy-paste pattern

@use code
@background dots

```text
Client treats nextCursor as black-box string
Server validates & decodes { createdAt, id } safely
```

## Three things to remember

@use cards

- :save: Zero coupling: Refactor underlying keys freely
- :file-text: Validate input: Reject malformed cursors with 400
- :activity: Add HMAC optional: Prevent curious client tampering

## Before you ship

@use checklist
@background dots

- [x] Zero coupling checked
- [ ] Validate input checked
- [ ] Add HMAC optional checked

## Save this **APIs** note

@use title
@background field

Change internal sort keys later without breaking SDKs

@button Bookmark for later

```caption
Base64url-encode cursor JSON on the server and document it strictly as an opaque string.

Change internal sort keys later without breaking SDKs

#opaquecursor #pagination #apidesign
```
