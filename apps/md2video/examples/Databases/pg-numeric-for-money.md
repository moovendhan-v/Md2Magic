---
app: md2video
version: 1
title: Never Use FLOAT for Money
format: wide
theme: dark
accent: "#cec527"
transition: sheet
voice: af_heart
music: none
---

# Never Use FLOAT for Money

@use title

Store prices as integer cents or exact NUMERIC

@say Eliminate rounding bugs like 0.1 + 0.2 by storing currency amounts in BIGINT cents or NUMERIC.

## Key points to watch

@use cards

- :circle-check: Binary float trap: 0.1 + 0.2 != 0.3 in IEEE 754
- :layers: Integer cents: Fast, exact, and zero rounding drift
- :gauge: Store currency: Never assume every amount is USD

@say Binary float trap, 0.1 + 0.2 != 0.3 in IEEE 754
@say Integer cents, Fast, exact, and zero rounding drift
@say Store currency, Never assume every amount is USD

## Practical example

@use code

```sql
amount_cents BIGINT NOT NULL CHECK (amount_cents >= 0),
currency     CHAR(3) NOT NULL
```

@say Store prices as integer cents or exact NUMERIC

## Rollout checklist

@use checklist

- [x] Binary float trap verified in staging
- [ ] Integer cents verified in staging
- [ ] Store currency verified in staging

@say Confirm binary float trap and integer cents before shipping.
