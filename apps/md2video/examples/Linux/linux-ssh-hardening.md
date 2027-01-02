---
app: md2video
version: 1
title: Harden SSH Servers in Five Lines
format: square
theme: light
accent: "#b724b3"
transition: circle
voice: bf_emma
music: none
---

# Harden SSH Servers in Five Lines

@use title

Disable password logins, root SSH, and stale keys

@say Enforce key-only SSH login and Ed25519 keys — or drop port 22 completely with SSM/Tailscale.

## Practical example

@use code

```text
PermitRootLogin no
PasswordAuthentication no
PubkeyAuthentication yes
```

@say Disable password logins, root SSH, and stale keys

## Step by step

@use steps

1. Test first: Baseline current behavior first.
2. Ed25519 keys: Make the smallest safe change.
3. Zero exposed: Monitor after rollout.

@say Start by checking test first.
@say Apply ed25519 keys carefully.
@say Finish with zero exposed and watch metrics.

## Remember this

@use cards

- :layers: Test first: Keep current session open before reload
- :gauge: Ed25519 keys: Stronger and shorter than old RSA
- :clock: Zero exposed: Put SSH behind VPN or SSM when possible

@say Test first, Keep current session open before reload
@say Ed25519 keys, Stronger and shorter than old RSA
@say Zero exposed, Put SSH behind VPN or SSM when possible
