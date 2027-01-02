---
app: md2video
version: 1
title: Protect Login & OTP Endpoints
format: square
theme: dark
accent: "#c4d747"
transition: slide
voice: af_heart
music: none
---

# Protect Login & OTP Endpoints

@use title

Stop credential stuffing and brute-force guessing fast

@say Apply tighter per-IP and per-account rate limits on login, password reset, and OTP verification.

## Practical example

@use code

```text
POST /login        -> 5 req / min per IP + email
POST /reset-email  -> 3 req / 15 min
POST /verify-otp   -> lock code after 5 tries
```

@say Stop credential stuffing and brute-force guessing fast

## Step by step

@use steps

1. Pair both keys: Baseline current behavior first.
2. Generic errors: Make the smallest safe change.
3. Alert spikes: Monitor after rollout.

@say Start by checking pair both keys.
@say Apply generic errors carefully.
@say Finish with alert spikes and watch metrics.

## Remember this

@use cards

- :tag: Pair both keys: IP alone misses distributed bots
- :database: Generic errors: Avoid revealing if email exists
- :server: Alert spikes: Monitor sudden 401 and 429 bursts

@say Pair both keys, IP alone misses distributed bots
@say Generic errors, Avoid revealing if email exists
@say Alert spikes, Monitor sudden 401 and 429 bursts
