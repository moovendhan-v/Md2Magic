---
app: md2video
version: 1
title: Covering Indexes with INCLUDE
format: square
theme: dark
accent: "#b925d0"
transition: slide
voice: am_michael
music: none
---

# Covering Indexes with INCLUDE

@use title

Trigger fast Index-Only Scans without heap reads

@say Add extra selected columns in INCLUDE so Postgres answers hot queries straight from the index.

## Practical example

@use code

```sql
CREATE INDEX users_email_inc_idx
ON users (email) INCLUDE (id, role);
```

@say Trigger fast Index-Only Scans without heap reads

## Step by step

@use steps

1. Smaller key: Baseline current behavior first.
2. Skip table heap: Make the smallest safe change.
3. Vacuum matters: Monitor after rollout.

@say Start by checking smaller key.
@say Apply skip table heap carefully.
@say Finish with vacuum matters and watch metrics.

## Remember this

@use cards

- :circle-check: Smaller key: INCLUDE columns stay out of sort tree
- :layers: Skip table heap: Enables Index Only Scan
- :gauge: Vacuum matters: Visibility map must stay up to date

@say Smaller key, INCLUDE columns stay out of sort tree
@say Skip table heap, Enables Index Only Scan
@say Vacuum matters, Visibility map must stay up to date
