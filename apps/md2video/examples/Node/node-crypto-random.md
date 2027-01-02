---
app: md2video
version: 1
title: Generate Secure Tokens with node:crypto
format: square
theme: dark
accent: "#533fd5"
transition: slide
voice: af_heart
music: none
---

# Generate Secure Tokens with node:crypto

@use title

Never use Math.random() for session IDs or OTP codes

@say Use crypto.randomBytes or crypto.randomUUID for every security-sensitive identifier.

## Practical example

@use code

```ts
import { randomBytes } from "node:crypto";
const token = randomBytes(32).toString("base64url");
```

@say Never use Math.random() for session IDs or OTP codes

## Step by step

@use steps

1. Predictable trap: Baseline current behavior first.
2. URL safe: Make the smallest safe change.
3. 256 bits: Monitor after rollout.

@say Start by checking predictable trap.
@say Apply url safe carefully.
@say Finish with 256 bits and watch metrics.

## Remember this

@use cards

- :server: Predictable trap: Math.random() is not cryptographic
- :network: URL safe: base64url works cleanly in links and headers
- :save: 256 bits: 32 random bytes resist brute force

@say Predictable trap, Math.random() is not cryptographic
@say URL safe, base64url works cleanly in links and headers
@say 256 bits, 32 random bytes resist brute force
