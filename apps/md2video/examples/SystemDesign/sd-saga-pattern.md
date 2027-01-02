---
app: md2video
version: 1
title: Handle Multi-Service Workflows with Sagas
format: tall
theme: dark
accent: "#4763e1"
transition: push
voice: af_heart
music: none
---

# Handle Multi-Service Workflows with Sagas

@use title

Replace distributed 2PC locks with compensating actions

@say Break cross-service orders into local transactions paired with explicit undo steps on failure.

## Why it matters

@use cards

- :refresh-cw: No global locks: Keeps services loosely coupled
- :eye: Idempotent undo: Compensations must retry safely
- :tag: Choreography vs orchestration: Orchestrate complex flows

@say No global locks, Keeps services loosely coupled
@say Idempotent undo, Compensations must retry safely
@say Choreography vs orchestration, Orchestrate complex flows

## Quick snippet

@use code

```text
Reserve stock -> Charge card -> Book ship
On failure:   Cancel ship -> Refund card -> Release stock
```

@say Break cross-service orders into local transactions paired with explicit undo steps on failure.

## The takeaway

@use words

Replace distributed 2PC locks with compensating actions

@say Keep handle multi-service workflows with sagas simple, repeatable, and verified in CI.
