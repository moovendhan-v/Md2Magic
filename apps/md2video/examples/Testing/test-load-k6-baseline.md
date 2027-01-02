---
app: md2video
version: 1
title: Smoke-Test Latency Under Load with k6
format: wide
theme: dark
accent: "#dc54de"
transition: wipe
voice: af_heart
music: none
---

# Smoke-Test Latency Under Load with k6

@use title

Catch connection pool limits and slow endpoints before launch

@say Script realistic traffic ramps in k6 with hard p95 thresholds checked against staging.

## Key points to watch

@use cards

- :gauge: Real bottlenecks: Reveals pool exhaustion and GC pauses
- :clock: Consistent baseline: Compare before/after major releases
- :refresh-cw: Safe target: Never load test production without plan

@say Real bottlenecks, Reveals pool exhaustion and GC pauses
@say Consistent baseline, Compare before/after major releases
@say Safe target, Never load test production without plan

## Practical example

@use code

```js
export const options = {
  vus: 50, duration: "30s",
  thresholds: { http_req_duration: ["p(95)<250"] },
};
```

@say Catch connection pool limits and slow endpoints before launch

## Rollout checklist

@use checklist

- [x] Real bottlenecks verified in staging
- [ ] Consistent baseline verified in staging
- [ ] Safe target verified in staging

@say Confirm real bottlenecks and consistent baseline before shipping.
