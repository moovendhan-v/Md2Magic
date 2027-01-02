---
app: md2video
version: 1
title: Assert Invariants with Conditions
format: tall
theme: light
accent: "#1848a5"
transition: fade
voice: bf_emma
music: none
---

# Assert Invariants with Conditions

@use title

Verify subnet AZs and ACM status during Terraform plans

@say Attach precondition and postcondition blocks to fail fast with readable error messages.

## Why it matters

@use cards

- :clock: Fail at root cause: Clearer than cryptic API errors
- :refresh-cw: Check outputs: Protect callers of shared modules
- :eye: Verify live state: Postconditions inspect returned values

@say Fail at root cause, Clearer than cryptic API errors
@say Check outputs, Protect callers of shared modules
@say Verify live state, Postconditions inspect returned values

## Quick snippet

@use code

```hcl
lifecycle {
  postcondition {
    condition     = self.status == "ISSUED"
    error_message = "ACM certificate not yet issued."
  }
}
```

@say Attach precondition and postcondition blocks to fail fast with readable error messages.

## The takeaway

@use words

Verify subnet AZs and ACM status during Terraform plans

@say Keep assert invariants with conditions simple, repeatable, and verified in CI.
