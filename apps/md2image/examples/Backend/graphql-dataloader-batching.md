---
app: md2image
version: 1
title: Batch GraphQL resolvers with DataLoader
sizes: carousel
theme: dark
accent: "#9f1239"
background: dots
font: clean
---

# Batch GraphQL resolvers<br>with **DataLoader**

@use title
@label GraphQL

Collapse twenty nested author lookups into one SQL query

## Create one loader per request

@use code

```ts loader.ts
export const makeUserLoader = () =>
  new DataLoader(async (ids: readonly string[]) => {
    const rows = await db.users.findByIds([...ids]);
    const map = new Map(rows.map((u) => [u.id, u]));
    return ids.map((id) => map.get(id) ?? null);
  });
```

## Two rules DataLoader requires

@use cards

- :list-ordered: Preserve order: Output array length and order must match input IDs
- :refresh-cw: Scope per request: Never share one DataLoader across users

## Resolver stays super clean

@use code
@background plain

```ts resolver.ts
Post: {
  author: (post, _args, ctx) =>
    ctx.loaders.users.load(post.authorId),
}
```

## GraphQL performance checks

@use checklist
@background plain

- [x] New DataLoader instantiated in request context
- [x] Missing IDs return null in exact slot
- [ ] Query depth and complexity limits enforced

## Fast nested **graphs**

@use title
@background field

DataLoader keeps GraphQL resolvers simple without sacrificing database efficiency.

@button Bookmark for GraphQL APIs

```caption
GraphQL makes nested queries effortless for clients — and easy for naive resolvers to spam the database. DataLoader batches every .load(id) call in the same tick into one query.

#graphql #backend #nodejs #performance
```
