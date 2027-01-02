---
app: md2video
version: 1
title: Design DynamoDB keys for your queries
format: wide
theme: dark
accent: "#6d28d9"
transition: push
voice: bf_emma
music: none
---

# Design DynamoDB keys for your queries

@use title

Model the access patterns first, never the table shape

@say DynamoDB delivers consistent low latency only when you query by key. If you design keys without listing your queries first, you end up running expensive scans.

## Pack related items together

@use compare

| PK | SK | Entity |
| --- | --- | --- |
| USER#42 | PROFILE | User profile |
| USER#42 | ORDER#2026-11-01 | Order summary |
| USER#42 | ORDER#2026-11-04 | Order summary |

@say Sharing a partition key groups a user's profile and orders under one fast query.
@say Prefixing the sort key lets you filter by entity type or date range with begins_with.

## Fetch all orders for one user

@use code

```ts query.ts
await ddb.send(new QueryCommand({
  TableName: "app",
  KeyConditionExpression:
    "PK = :pk AND begins_with(SK, :prefix)",
  ExpressionAttributeValues: {
    ":pk": "USER#42",
    ":prefix": "ORDER#",
  },
}));
```

@say One single Query fetches every order for user forty-two without scanning other users.

## Avoid hot partitions

@use cards

- :circle-x: Static partition key: Putting all events under TENANT#ALL throttles writes
- :circle-check: High cardinality: Spread writes across user, order, or shard IDs
- :database: GSIs only when needed: Each secondary index duplicates write cost

@say Choose partition keys with wide distribution so load spreads evenly across storage partitions.
