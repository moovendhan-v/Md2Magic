---
app: md2video
version: 1
title: Stop User Enumeration on Auth Forms
format: tall
theme: light
accent: "#1371b4"
transition: push
voice: bm_george
music: none
---

# Stop User Enumeration on Auth Forms

@use title

Return identical messages for missing and wrong passwords

@say Prevent attackers from harvesting valid customer emails via password reset or login error text.

## Why it matters

@use cards

- :database: Match timing: Hash dummy password when user missing
- :server: Same status: Return 200 consistently on reset forms
- :network: Check signup: Verify email cleanly without leaks

@say Match timing, Hash dummy password when user missing
@say Same status, Return 200 consistently on reset forms
@say Check signup, Verify email cleanly without leaks

## Quick snippet

@use code

```text
Always return: "If an account exists, we sent a reset link."
```

@say Prevent attackers from harvesting valid customer emails via password reset or login error text.

## The takeaway

@use words

Return identical messages for missing and wrong passwords

@say Keep stop user enumeration on auth forms simple, repeatable, and verified in CI.
