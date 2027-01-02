---
app: md2image
version: 1
title: Five Rules for Handling App Secrets
sizes: carousel
theme: light
accent: "#af4b0e"
background: paper
font: narrow
---

# Five Rules for Handling App **Secrets**

@use title
@label Security

Keep API keys safe across laptops, CI, and production

## Key takeaways

@use cards
@background plain

- :circle-check: Use .env.example: Commit blank placeholder keys only
- :layers: Turn on scanning: Enable GitHub push protection
- :gauge: Check logs: Redact Authorization & Cookie headers

## Quick reference

@use code

```text
1. Never commit .env to Git
2. Never paste prod keys in Slack/tickets
3. Use separate keys per environment
4. Inject via vault or OIDC at runtime
5. Rotate on engineer offboarding
```

## Action checklist

@use checklist
@background plain

- [x] Use .env.example checked
- [ ] Turn on scanning checked
- [ ] Check logs checked

## Save this **Security** note

@use title
@background field

Keep API keys safe across laptops, CI, and production

@button Bookmark for later

```caption
No secrets in Git, Slack, screenshots, or client bundles — rotate fast and scope tightly.

Keep API keys safe across laptops, CI, and production

#secretmanagement #envhygiene #security
```
