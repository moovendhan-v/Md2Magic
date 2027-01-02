---
app: md2video
version: 1
title: Force HTTPS Always with HSTS
format: wide
theme: dark
accent: "#e13365"
transition: wipe
voice: am_michael
music: none
---

# Force HTTPS Always with HSTS

@use title

Stop protocol downgrade attacks with Strict-Transport-Security

@say Send HSTS so browsers automatically refuse plain HTTP connections after the first visit.

## Key points to watch

@use cards

- :server: Ramp max-age: Start small before locking 1 year
- :network: Subdomains: Ensure every subdomain supports HTTPS
- :save: Preload careful: Harder to undo once submitted

@say Ramp max-age, Start small before locking 1 year
@say Subdomains, Ensure every subdomain supports HTTPS
@say Preload careful, Harder to undo once submitted

## Practical example

@use code

```http
Strict-Transport-Security: max-age=31536000; includeSubDomains
```

@say Stop protocol downgrade attacks with Strict-Transport-Security

## Rollout checklist

@use checklist

- [x] Ramp max-age verified in staging
- [ ] Subdomains verified in staging
- [ ] Preload careful verified in staging

@say Confirm ramp max-age and subdomains before shipping.
