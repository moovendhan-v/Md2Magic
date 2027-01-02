---
app: md2video
version: 1
title: Single Source with z.infer in Zod
format: wide
theme: dark
accent: "#23e77d"
transition: sheet
voice: af_heart
music: none
---

# Single Source with z.infer in Zod

@use title

Keep TypeScript types and runtime validation unified

@say Define one Zod schema and derive the static TypeScript type instead of writing both by hand.

## Key points to watch

@use cards

- :save: No drift: Runtime check always matches TS type
- :file-text: Boundary parse: Validate API responses and env vars
- :activity: Transforms: Coerce dates and trim strings cleanly

@say No drift, Runtime check always matches TS type
@say Boundary parse, Validate API responses and env vars
@say Transforms, Coerce dates and trim strings cleanly

## Practical example

@use code

```ts
const User = z.object({ id: z.string(), age: z.number() });
type User = z.infer<typeof User>;
```

@say Keep TypeScript types and runtime validation unified

## Rollout checklist

@use checklist

- [x] No drift verified in staging
- [ ] Boundary parse verified in staging
- [ ] Transforms verified in staging

@say Confirm no drift and boundary parse before shipping.
