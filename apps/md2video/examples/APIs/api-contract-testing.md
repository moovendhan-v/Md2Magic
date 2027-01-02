---
app: md2video
version: 1
title: Catch Service Drift with Contract Tests
format: square
theme: dark
accent: "#3173e3"
transition: cut
voice: af_heart
music: none
---

# Catch Service Drift with Contract Tests

@use title

Verify consumer expectations before merging provider changes

@say Run consumer-driven contract tests so microservice API mismatches fail in CI, not production.

## Practical example

@use code

```text
Consumer declares: GET /v1/user expects { id, email }
Provider CI verifies every declared contract
```

@say Verify consumer expectations before merging provider changes

## Step by step

@use steps

1. Faster than E2E: Baseline current behavior first.
2. Instant feedback: Make the smallest safe change.
3. Pair OpenAPI: Monitor after rollout.

@say Start by checking faster than e2e.
@say Apply instant feedback carefully.
@say Finish with pair openapi and watch metrics.

## Remember this

@use cards

- :server: Faster than E2E: No full staging stack required
- :network: Instant feedback: Breaks PR that renames used fields
- :save: Pair OpenAPI: Combine schema diffs with real shapes

@say Faster than E2E, No full staging stack required
@say Instant feedback, Breaks PR that renames used fields
@say Pair OpenAPI, Combine schema diffs with real shapes
