---
app: md2image
version: 1
title: Respect Retry-After in API Clients & SDKs
sizes: carousel
theme: light
accent: "#86951d"
background: plain
font: clean
---

# Respect Retry-After in API Clients & **SDKs**

@use title
@label APIs

Handle both integer seconds and HTTP-date formats cleanly

## Key takeaways

@use cards
@background dots

- :save: Stop bans: Ignoring 429 gets client IPs blocked
- :file-text: Cap wait: Bound max wait so UI never hangs forever
- :activity: Show users: Display friendly countdown message

## Quick reference

@use code

```ts
const ra = res.headers.get("retry-after");
const ms = ra && /^\d+$/.test(ra) ? Number(ra) * 1000 : 2000;
```

## Action checklist

@use checklist
@background dots

- [x] Stop bans checked
- [ ] Cap wait checked
- [ ] Show users checked

## Save this **APIs** note

@use title
@background field

Handle both integer seconds and HTTP-date formats cleanly

@button Bookmark for later

```caption
Parse Retry-After headers when receiving 429 or 503 before computing exponential backoff.

Handle both integer seconds and HTTP-date formats cleanly

#retryafter #429client #sdk
```
