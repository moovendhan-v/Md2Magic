---
app: md2video
version: 1
title: Block Private IP Ranges on Fetches
format: tall
theme: light
accent: "#91217f"
transition: fade
voice: bf_emma
music: none
---

# Block Private IP Ranges on Fetches

@use title

Filter loopback, RFC 1918, and metadata IPs safely

@say Validate parsed DNS results against private CIDR ranges before issuing outbound server fetches.

## Why it matters

@use cards

- :check: Post-DNS check: Stops DNS rebinding bypasses
- :circle-check: Scheme lock: Allow only https:// URLs
- :layers: Disable redirects: Re-validate every redirect hop

@say Post-DNS check, Stops DNS rebinding bypasses
@say Scheme lock, Allow only https,// URLs
@say Disable redirects, Re-validate every redirect hop

## Quick snippet

@use code

```text
Deny: 127.0.0.0/8, 10.0.0.0/8, 172.16.0.0/12,
      192.168.0.0/16, 169.254.0.0/16, ::1
```

@say Validate parsed DNS results against private CIDR ranges before issuing outbound server fetches.

## The takeaway

@use words

Filter loopback, RFC 1918, and metadata IPs safely

@say Keep block private ip ranges on fetches simple, repeatable, and verified in CI.
