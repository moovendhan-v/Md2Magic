---
app: md2video
version: 1
title: Log Security Events Without PII
format: wide
theme: dark
accent: "#82dc18"
transition: dip
voice: af_heart
music: none
---

# Log Security Events Without PII

@use title

Record logins, role changes, and key revocations cleanly

@say Emit tamper-evident audit logs answering who did what, when, and from which context.

## Key points to watch

@use cards

- :circle-check: Never log secrets: Strip tokens, cookies, passwords
- :layers: Keep separate: Restrict write/delete access strictly
- :gauge: Useful retention: Store longer than noisy debug logs

@say Never log secrets, Strip tokens, cookies, passwords
@say Keep separate, Restrict write/delete access strictly
@say Useful retention, Store longer than noisy debug logs

## Practical example

@use code

```json
{
  "event": "role.updated",
  "actorId": "usr_1",
  "targetId": "usr_9",
  "newRole": "admin"
}
```

@say Record logins, role changes, and key revocations cleanly

## Rollout checklist

@use checklist

- [x] Never log secrets verified in staging
- [ ] Keep separate verified in staging
- [ ] Useful retention verified in staging

@say Confirm never log secrets and keep separate before shipping.
