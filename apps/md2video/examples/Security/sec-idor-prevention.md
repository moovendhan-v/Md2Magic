---
app: md2video
version: 1
title: Stop IDOR Broken Access Control
format: tall
theme: dark
accent: "#dbb524"
transition: push
voice: af_heart
music: none
---

# Stop IDOR Broken Access Control

@use title

Verify record ownership on every single ID lookup

@say Never trust URL IDs alone — scope every database read and write to the authenticated user or org.

## Why it matters

@use cards

- :activity: Top OWASP risk: #1 broken access control flaw
- :check: Return 404: Avoid confirming other users' IDs exist
- :circle-check: Test cross-tenant: Assert user B cannot read user A

@say Top OWASP risk, #1 broken access control flaw
@say Return 404, Avoid confirming other users' IDs exist
@say Test cross-tenant, Assert user B cannot read user A

## Quick snippet

@use code

```ts
const doc = await db.docs.findFirst({
  where: { id: req.params.id, orgId: req.user.orgId },
});
```

@say Never trust URL IDs alone — scope every database read and write to the authenticated user or org.

## The takeaway

@use words

Verify record ownership on every single ID lookup

@say Keep stop idor broken access control simple, repeatable, and verified in CI.
