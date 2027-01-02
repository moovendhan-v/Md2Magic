---
app: md2image
version: 1
title: Why HTTP Caching Is Tricky in GraphQL
sizes: carousel
theme: dark
accent: "#943cec"
background: gradient
font: bold
---

# Why HTTP Caching Is Tricky in **GraphQL**

@use title
@label APIs

Understand persisted queries before shipping public GraphQL

## Key takeaways

@use cards
@background plain

- :layers: Persisted query: Map query hash -> cached GET URL
- :gauge: Security bonus: Allow-list approved prod query hashes
- :clock: Hybrid works: Serve public read feeds via cached REST

## Quick reference

@use code

```text
REST GET:     cached natively at every CDN edge
GraphQL POST: bypasses CDN unless using APQ / GET
```

## Action checklist

@use checklist
@background plain

- [x] Persisted query checked
- [ ] Security bonus checked
- [ ] Hybrid works checked

## Save this **APIs** note

@use title
@background field

Understand persisted queries before shipping public GraphQL

@button Bookmark for later

```caption
GraphQL POST requests skip standard CDN caching — use GET persisted queries when reads dominate.

Understand persisted queries before shipping public GraphQL

#graphqlcaching #apq #persistedquery
```
