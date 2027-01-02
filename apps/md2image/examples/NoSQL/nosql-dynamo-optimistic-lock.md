---
app: md2image
version: 1
title: Optimistic Locking with Version Numbers
sizes: carousel
theme: light
accent: "#18cd89"
background: corner
font: clean
---

# Optimistic Locking with Version **Numbers**

@use title
@label NoSQL

Prevent two writers from overwriting each other in DynamoDB

## Key takeaways

@use cards
@background plain

- :gauge: Zero locks: Scales cleanly under high concurrency
- :clock: Retry safely: Re-read fresh item on ConditionalCheckFailed
- :refresh-cw: Works great: Balances, status transitions, configs

## Quick reference

@use code

```ts
ConditionExpression: "#v = :expected"
UpdateExpression: "SET #v = #v + :one, total = :t"
```

## Action checklist

@use checklist
@background plain

- [x] Zero locks checked
- [ ] Retry safely checked
- [ ] Works great checked

## Save this **NoSQL** note

@use title
@background field

Prevent two writers from overwriting each other in DynamoDB

@button Bookmark for later

```caption
Increment a version attribute on every write guarded by a ConditionExpression.

Prevent two writers from overwriting each other in DynamoDB

#dynamodboptimisticlocking #version
```
