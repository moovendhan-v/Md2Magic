---
app: md2video
version: 1
title: Roll back a canary
format: tall
theme: dark
accent: "#c84333"
transition: cut
voice: otis
music: none
---

# Roll back a canary

@use title

A checkout incident drill

@say Right after a small release, shoppers start seeing a blank confirmation page. Should we roll back?

## Sample incident log

@use timeline

- 14:00: Canary starts
- 14:03: Checkout errors rise
- 14:04: Rollout paused

@say A small share of checkout traffic moves to the new build.
@say A few minutes later, server errors climb.
@say Pause the rollout while you compare the builds.

## Separate the two versions

@use bars

| Build | Error rate |
| --- | --- |
| Stable | 0.2% |
| Canary | 6.4% |

@say Here are example error rates for the same route and time window.
@say The stable version is close to its usual rate.
@say The canary is failing far more often. Check request counts and traces to confirm the pattern.

## Can stable take over?

@use checklist

- [ ] Enough healthy instances
- [ ] Compatible data and schema
- [ ] In-flight orders accounted for

@say Check that the stable pool can handle all traffic.
@say Confirm that the older code can read anything the new code wrote.
@say Track pending orders by ID. A missing confirmation can still mean a successful charge.

## If the checks pass

@use steps

1. Route: Send new traffic to stable
2. Drain: Let pending checkouts finish
3. Preserve: Save traces and build IDs

@say Move new requests back to the stable build.
@say Let requests already on the canary finish. Avoid replaying payments.
@say Keep the failing traces and release identifiers for the investigation.

## Confirm recovery

@use cards

- :activity: Errors: Back at baseline
- :shopping-cart: Test order: One confirmation
- :receipt: Reconciliation: No duplicate charges

@say Watch errors and latency over a full alert window under normal load.
@say Run a synthetic checkout with a test payment method and verify the confirmation.
@say Reconcile affected orders against payment records before closing the incident.
