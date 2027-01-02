---
app: md2video
version: 1
title: Block Mass Assignment Exploits
format: wide
theme: light
accent: "#1f8a93"
transition: wipe
voice: bm_george
music: none
---

# Block Mass Assignment Exploits

@use title

Pick allowed fields explicitly instead of spreading req.body

@say Never pass raw request bodies directly into ORM create or update calls.

## Key points to watch

@use cards

- :check: Admin trap: Stops role: 'admin' injection
- :circle-check: Use strict schemas: Strip unknown keys with Zod
- :layers: Test negative: Send extra privileged fields in tests

@say Admin trap, Stops role, 'admin' injection
@say Use strict schemas, Strip unknown keys with Zod
@say Test negative, Send extra privileged fields in tests

## Practical example

@use diff

```diff
-await db.users.update({ id, data: req.body });
+await db.users.update({
+  id,
+  data: { name: body.name, bio: body.bio },
+});
```

@say Pick allowed fields explicitly instead of spreading req.body

## Rollout checklist

@use checklist

- [x] Admin trap verified in staging
- [ ] Use strict schemas verified in staging
- [ ] Test negative verified in staging

@say Confirm admin trap and use strict schemas before shipping.
