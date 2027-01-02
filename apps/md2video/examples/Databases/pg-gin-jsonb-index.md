---
app: md2video
version: 1
title: Index JSONB Fast with GIN
format: tall
theme: light
accent: "#9db329"
transition: push
voice: bf_emma
music: none
---

# Index JSONB Fast with GIN

@use title

Stop full table scans on semi-structured JSONB filters

@say Create a GIN index on JSONB columns queried with containment operators like @>.

## Why it matters

@use cards

- :layers: Smaller index: jsonb_path_ops trims size for @> queries
- :gauge: Use containment: Prefer metadata @> '{"k":"v"}'
- :clock: Write cost: GIN updates cost more on heavy inserts

@say Smaller index, jsonb_path_ops trims size for @> queries
@say Use containment, Prefer metadata @> '{"k","v"}'
@say Write cost, GIN updates cost more on heavy inserts

## Quick snippet

@use code

```sql
CREATE INDEX events_meta_gin
ON events USING GIN (metadata jsonb_path_ops);
```

@say Create a GIN index on JSONB columns queried with containment operators like @>.

## The takeaway

@use words

Stop full table scans on semi-structured JSONB filters

@say Keep index jsonb fast with gin simple, repeatable, and verified in CI.
