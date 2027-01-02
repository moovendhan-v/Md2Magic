---
app: md2video
version: 1
title: RDS Blue-Green Engine Upgrades
format: tall
theme: light
accent: "#7bbd14"
transition: fade
voice: bm_george
music: none
---

# RDS Blue-Green Engine Upgrades

@use title

Upgrade PostgreSQL major versions with minimal downtime

@say Clone production RDS into a green staging environment, validate upgrades, and switch over cleanly.

## Why it matters

@use cards

- :file-text: Rehearsal: Test real app traffic against green
- :activity: Zero surprise: Verify extensions and query plans
- :check: Fast switch: Cut over once replica lag hits zero

@say Rehearsal, Test real app traffic against green
@say Zero surprise, Verify extensions and query plans
@say Fast switch, Cut over once replica lag hits zero

## Quick snippet

@use terminal

```console
$ aws rds create-blue-green-deployment \
  --source-arn "$DB_ARN" --target-engine-version 16.4
```

@say Clone production RDS into a green staging environment, validate upgrades, and switch over cleanly.

## The takeaway

@use words

Upgrade PostgreSQL major versions with minimal downtime

@say Keep rds blue-green engine upgrades simple, repeatable, and verified in CI.
