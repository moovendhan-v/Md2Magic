---
app: md2video
version: 1
title: Mock Only External Boundaries
format: wide
theme: light
accent: "#2b1f93"
transition: dip
voice: bm_george
music: none
---

# Mock Only External Boundaries

@use title

Keep internal collaborators real for higher confidence

@say Stub Stripe, SMTP, and third-party HTTP via MSW or fakes — avoid mocking your own pure functions.

## Key points to watch

@use cards

- :check: Catches wiring bugs: Real internal modules talk together
- :circle-check: MSW power: Reuses identical fetch path in tests
- :layers: Less brittle: Survives internal helper splits

@say Catches wiring bugs, Real internal modules talk together
@say MSW power, Reuses identical fetch path in tests
@say Less brittle, Survives internal helper splits

## Practical example

@use code

```ts
server.use(http.post("https://api.stripe.com/*", () => HttpResponse.json({ id: "ch_1" })));
```

@say Keep internal collaborators real for higher confidence

## Rollout checklist

@use checklist

- [x] Catches wiring bugs verified in staging
- [ ] MSW power verified in staging
- [ ] Less brittle verified in staging

@say Confirm catches wiring bugs and msw power before shipping.
