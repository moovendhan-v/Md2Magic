---
app: md2video
version: 1
title: Protect GraphQL Schemas in Prod
format: tall
theme: light
accent: "#c2b524"
transition: zoom
voice: bm_george
music: none
---

# Protect GraphQL Schemas in Prod

@use title

Disable introspection or require auth on private graphs

@say Avoid exposing internal mutation names and comments to anonymous scanners in production.

## Why it matters

@use cards

- :eye: Still authorize: Hiding schema is not access control
- :tag: Keep dev fast: Leave enabled locally and in staging
- :database: Pair cost limits: Guard query depth and aliases

@say Still authorize, Hiding schema is not access control
@say Keep dev fast, Leave enabled locally and in staging
@say Pair cost limits, Guard query depth and aliases

## Quick snippet

@use code

```ts
const server = new ApolloServer({
  introspection: process.env.NODE_ENV !== "production",
});
```

@say Avoid exposing internal mutation names and comments to anonymous scanners in production.

## The takeaway

@use words

Disable introspection or require auth on private graphs

@say Keep protect graphql schemas in prod simple, repeatable, and verified in CI.
