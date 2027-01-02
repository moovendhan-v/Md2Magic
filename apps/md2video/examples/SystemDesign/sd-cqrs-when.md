---
app: md2video
version: 1
title: When CQRS Helps (and When It Overkill)
format: square
theme: light
accent: "#5aa914"
transition: slide
voice: bf_emma
music: none
---

# When CQRS Helps (and When It Overkill)

@use title

Separate heavy read models only when shapes diverge wildly

@say Keep one model for normal CRUD; split read projections only when reporting or search needs different layouts.

## Practical example

@use code

```text
Write side: normalized Postgres for invariants
Read side:  denormalized table or Elasticsearch projection
```

@say Separate heavy read models only when shapes diverge wildly

## Step by step

@use steps

1. Skip early: Baseline current behavior first.
2. Shines when: Make the smallest safe change.
3. Pair outbox: Monitor after rollout.

@say Start by checking skip early.
@say Apply shines when carefully.
@say Finish with pair outbox and watch metrics.

## Remember this

@use cards

- :clock: Skip early: Adds sync lag and extra ops burden
- :refresh-cw: Shines when: Reads vastly outnumber complex writes
- :eye: Pair outbox: Update read projections reliably

@say Skip early, Adds sync lag and extra ops burden
@say Shines when, Reads vastly outnumber complex writes
@say Pair outbox, Update read projections reliably
