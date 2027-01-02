---
app: md2video
version: 1
title: Model Expected GraphQL Errors as Unions
format: square
theme: light
accent: "#95951d"
transition: cut
voice: bf_emma
music: none
---

# Model Expected GraphQL Errors as Unions

@use title

Keep HTTP errors for outages and types for user errors

@say Return typed union results for validation or business rules so clients handle them cleanly.

## Practical example

@use code

```graphql
union CreateUserResult = User | EmailTakenError | InvalidInputError
```

@say Keep HTTP errors for outages and types for user errors

## Step by step

@use steps

1. Explicit types: Baseline current behavior first.
2. Reserve errors[]: Make the smallest safe change.
3. Predictable UI: Monitor after rollout.

@say Start by checking explicit types.
@say Apply reserve errors[] carefully.
@say Finish with predictable ui and watch metrics.

## Remember this

@use cards

- :check: Explicit types: Codegen catches unhandled states
- :circle-check: Reserve errors[]: Use top-level errors for unexpected bugs
- :layers: Predictable UI: Forms map error codes directly

@say Explicit types, Codegen catches unhandled states
@say Reserve errors[], Use top-level errors for unexpected bugs
@say Predictable UI, Forms map error codes directly
