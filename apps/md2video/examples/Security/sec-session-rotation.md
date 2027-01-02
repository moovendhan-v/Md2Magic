---
app: md2video
version: 1
title: Rotate Session IDs After Login
format: tall
theme: dark
accent: "#dc5c56"
transition: push
voice: am_michael
music: none
---

# Rotate Session IDs After Login

@use title

Prevent session fixation when privilege levels change

@say Issue a brand-new session identifier on login, MFA verification, and password reset.

## Why it matters

@use cards

- :gauge: Kill old ID: Attacker's pre-login cookie becomes dead
- :clock: Password reset: Revoke all other active sessions
- :refresh-cw: Logout clean: Delete server session and clear cookie

@say Kill old ID, Attacker's pre-login cookie becomes dead
@say Password reset, Revoke all other active sessions
@say Logout clean, Delete server session and clear cookie

## Quick snippet

@use code

```ts
req.session.regenerate((err) => {
  req.session.userId = user.id;
});
```

@say Issue a brand-new session identifier on login, MFA verification, and password reset.

## The takeaway

@use words

Prevent session fixation when privilege levels change

@say Keep rotate session ids after login simple, repeatable, and verified in CI.
