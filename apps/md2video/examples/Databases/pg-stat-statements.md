---
app: md2video
version: 1
title: Find Top Costly Queries with pg_stat_statements
format: wide
theme: light
accent: "#33a11b"
transition: dip
voice: bf_emma
music: none
---

# Find Top Costly Queries with pg_stat_statements

@use title

Rank queries by total database time, not guesses

@say Enable pg_stat_statements to spot small frequent queries consuming the most CPU overall.

## Key points to watch

@use cards

- :clock: Total time: Catches 1ms queries run a million times
- :refresh-cw: Normalize args: Groups identical query shapes together
- :eye: Review weekly: Fix top three before upgrading hardware

@say Total time, Catches 1ms queries run a million times
@say Normalize args, Groups identical query shapes together
@say Review weekly, Fix top three before upgrading hardware

## Practical example

@use code

```sql
SELECT query, calls, round(total_exec_time::numeric, 1) AS ms
FROM pg_stat_statements
ORDER BY total_exec_time DESC LIMIT 10;
```

@say Rank queries by total database time, not guesses

## Rollout checklist

@use checklist

- [x] Total time verified in staging
- [ ] Normalize args verified in staging
- [ ] Review weekly verified in staging

@say Confirm total time and normalize args before shipping.
