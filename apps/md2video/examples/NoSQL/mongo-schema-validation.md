---
app: md2video
version: 1
title: Enforce MongoDB JSON Schema
format: wide
theme: dark
accent: "#39d831"
transition: wipe
voice: af_heart
music: none
---

# Enforce MongoDB JSON Schema

@use title

Catch malformed documents right at the database layer

@say Attach $jsonSchema validators on collections so typos never pollute production documents.

## Key points to watch

@use cards

- :save: Strict mode: Reject bad writes immediately
- :file-text: Warn mode: Roll out validation safely on legacy data
- :activity: Shared contract: Mirror Zod or TypeScript types

@say Strict mode, Reject bad writes immediately
@say Warn mode, Roll out validation safely on legacy data
@say Shared contract, Mirror Zod or TypeScript types

## Practical example

@use code

```js
db.createCollection("users", {
  validator: { $jsonSchema: { required: ["email"] } }
});
```

@say Catch malformed documents right at the database layer

## Rollout checklist

@use checklist

- [x] Strict mode verified in staging
- [ ] Warn mode verified in staging
- [ ] Shared contract verified in staging

@say Confirm strict mode and warn mode before shipping.
