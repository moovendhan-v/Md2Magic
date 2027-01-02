---
app: md2video
version: 1
title: Prevent Overwrites with ConditionExpression
format: square
theme: light
accent: "#9e1f20"
transition: slide
voice: bf_emma
music: none
---

# Prevent Overwrites with ConditionExpression

@use title

Stop lost updates in DynamoDB without locking

@say Use ConditionExpression to enforce optimistic concurrency or attribute_not_exists on inserts.

## Practical example

@use code

```ts
ConditionExpression: "attribute_not_exists(PK)"
```

@say Stop lost updates in DynamoDB without locking

## Step by step

@use steps

1. Unique constraint: Baseline current behavior first.
2. Version check: Make the smallest safe change.
3. Zero lock wait: Monitor after rollout.

@say Start by checking unique constraint.
@say Apply version check carefully.
@say Finish with zero lock wait and watch metrics.

## Remember this

@use cards

- :clock: Unique constraint: Blocks duplicate registrations
- :refresh-cw: Version check: Compare version = :expected on updates
- :eye: Zero lock wait: Retries only on rare contention

@say Unique constraint, Blocks duplicate registrations
@say Version check, Compare version = ,expected on updates
@say Zero lock wait, Retries only on rare contention
