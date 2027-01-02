---
app: md2video
version: 1
title: Test Behavior, Not Implementation Details
format: wide
theme: light
accent: "#11b64b"
transition: wipe
voice: bf_emma
music: none
---

# Test Behavior, Not Implementation Details

@use title

Keep tests green during harmless internal refactors

@say Assert public outputs and user-visible outcomes instead of private helper call counts.

## Key points to watch

@use cards

- :database: Refactor friendly: Rename internals without breaking CI
- :server: Higher signal: Catches bugs users actually feel
- :network: Less mocking: Only mock slow network edges

@say Refactor friendly, Rename internals without breaking CI
@say Higher signal, Catches bugs users actually feel
@say Less mocking, Only mock slow network edges

## Practical example

@use diff

```diff
-expect(helperSpy).toHaveBeenCalledTimes(3);
+expect(screen.getByText("Saved")).toBeVisible();
```

@say Keep tests green during harmless internal refactors

## Rollout checklist

@use checklist

- [x] Refactor friendly verified in staging
- [ ] Higher signal verified in staging
- [ ] Less mocking verified in staging

@say Confirm refactor friendly and higher signal before shipping.
