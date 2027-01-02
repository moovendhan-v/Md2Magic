---
app: md2image
version: 1
title: Build Safe Email Magic-Link Logins
sizes: carousel
theme: dark
accent: "#26d7d9"
background: corner
font: bold
---

# Build Safe Email Magic-Link **Logins**

@use title
@label Security

Prevent email security scanners from burning one-time links

## Key takeaways

@use cards
@background plain

- :network: Short expiry: Expire magic links within 10-15 min
- :save: Single use: Mark usedAt atomically on consumption
- :file-text: Hash token: Store SHA-256 hash in DB, never raw token

## Quick reference

@use code

```text
Email link -> GET opens page with "Sign in" button
Button click -> POST consumes hashed one-time token
```

## Action checklist

@use checklist
@background plain

- [x] Short expiry checked
- [ ] Single use checked
- [ ] Hash token checked

## Save this **Security** note

@use title
@background field

Prevent email security scanners from burning one-time links

@button Bookmark for later

```caption
Use a confirmation button click on landing (POST) so corporate link prefetchers never consume tokens.

Prevent email security scanners from burning one-time links

#magiclinksecurity #prefetcher #auth
```
