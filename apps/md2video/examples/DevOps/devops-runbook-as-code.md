---
app: md2video
version: 1
title: Keep Incident Runbooks Beside the Service
format: wide
theme: dark
accent: "#18dc77"
transition: sheet
voice: af_heart
music: none
---

# Keep Incident Runbooks Beside the Service

@use title

Write executable recovery steps tested before outages hit

@say Store concise runbooks right in the repo with exact commands, checks, and escalation contacts.

## Key points to watch

@use cards

- :circle-check: Fresh context: Updated in same PR that changes service
- :layers: Copy-paste ready: No hunting across stale wikis
- :gauge: Test in drills: Walk new engineers through regularly

@say Fresh context, Updated in same PR that changes service
@say Copy-paste ready, No hunting across stale wikis
@say Test in drills, Walk new engineers through regularly

## Practical example

@use code

```text
1. Symptoms & alert link
2. First 3 read-only checks
3. Safe mitigation / rollback
4. Escalation owner
```

@say Write executable recovery steps tested before outages hit

## Rollout checklist

@use checklist

- [x] Fresh context verified in staging
- [ ] Copy-paste ready verified in staging
- [ ] Test in drills verified in staging

@say Confirm fresh context and copy-paste ready before shipping.
