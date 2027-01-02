---
app: md2video
version: 1
title: Stop Abusive GraphQL Queries
format: wide
theme: dark
accent: "#a621de"
transition: sheet
voice: am_michael
music: none
---

# Stop Abusive GraphQL Queries

@use title

Enforce depth limits and complexity budgets on GraphQL

@say Prevent deeply nested circular queries from exhausting CPU and database connections.

## Key points to watch

@use cards

- :activity: Cap depth: Block Post->Author->Posts->Author loops
- :check: Cost analysis: Weight list fields by requested limit
- :circle-check: Disable introspect: Restrict schema dump if private

@say Cap depth, Block Post->Author->Posts->Author loops
@say Cost analysis, Weight list fields by requested limit
@say Disable introspect, Restrict schema dump if private

## Practical example

@use code

```ts
validationRules: [depthLimit(6)]
```

@say Enforce depth limits and complexity budgets on GraphQL

## Rollout checklist

@use checklist

- [x] Cap depth verified in staging
- [ ] Cost analysis verified in staging
- [ ] Disable introspect verified in staging

@say Confirm cap depth and cost analysis before shipping.
