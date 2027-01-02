---
app: md2image
version: 1
title: Pick cookie vs localStorage vs sessionStorage vs IndexedDB
sizes: carousel
theme: light
accent: "#13a070"
background: plain
font: clean
---

# Pick cookie vs localStorage vs sessionStorage vs **IndexedDB**

@use title
@label Frontend

Store every kind of browser data in the safest spot

## Key takeaways

@use cards
@background dots

- :save: Never tokens: Keep JWTs out of localStorage
- :file-text: Sync warning: Avoid huge JSON in localStorage
- :activity: Clear logout: Wipe user-scoped drafts on sign out

## Quick reference

@use code

```text
HttpOnly cookie: auth sessions (hidden from JS)
localStorage:    tiny non-sensitive UI prefs (~5MB)
sessionStorage:  single-tab draft state
IndexedDB:       large offline app datasets
```

## Action checklist

@use checklist
@background dots

- [x] Never tokens checked
- [ ] Sync warning checked
- [ ] Clear logout checked

## Save this **Frontend** note

@use title
@background field

Store every kind of browser data in the safest spot

@button Bookmark for later

```caption
Match sensitivity, lifetime, size limit, and server-send behavior cleanly.

Store every kind of browser data in the safest spot

#cookievslocalstoragevsindexeddb
```
