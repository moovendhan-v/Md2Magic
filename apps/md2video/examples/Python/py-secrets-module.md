---
app: md2video
version: 1
title: Use secrets, Not random, for Tokens
format: square
theme: dark
accent: "#52e0d1"
transition: cut
voice: am_michael
music: none
---

# Use secrets, Not random, for Tokens

@use title

Generate cryptographically strong OTPs and API keys

@say Use Python's built-in secrets module whenever predicting a value would break security.

## Practical example

@use code

```python
import secrets
token = secrets.token_urlsafe(32)
```

@say Generate cryptographically strong OTPs and API keys

## Step by step

@use steps

1. CSPRNG backed: Baseline current behavior first.
2. Constant compare: Make the smallest safe change.
3. Never random: Monitor after rollout.

@say Start by checking csprng backed.
@say Apply constant compare carefully.
@say Finish with never random and watch metrics.

## Remember this

@use cards

- :gauge: CSPRNG backed: Uses OS randomness directly
- :clock: Constant compare: Pair with secrets.compare_digest()
- :refresh-cw: Never random: random is strictly for simulations

@say CSPRNG backed, Uses OS randomness directly
@say Constant compare, Pair with secrets.compare_digest()
@say Never random, random is strictly for simulations
