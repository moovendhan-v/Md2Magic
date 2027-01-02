---
app: md2image
version: 1
title: Verify webhook signatures with HMAC
sizes: carousel, blog
theme: dark
accent: "#10b981"
background: glow
font: clean
---

# Verify **webhook**<br>signatures safely

@use title
@label Security

Never trust an incoming POST request without checking its signature

## Why naive endpoints break

@use steps

1. Attacker sends fake payment.succeeded JSON.
2. Your server skips signature verification.
3. Account unlocks without a real payment.

## Verify raw bytes with timing-safe compare

@use code
@background plain

```ts webhook.ts
import crypto from "node:crypto";

function verify(raw: Buffer, sig: string, secret: string) {
  const expected = crypto
    .createHmac("sha256", secret)
    .update(raw)
    .digest("hex");
  return crypto.timingSafeEqual(
    Buffer.from(sig),
    Buffer.from(expected)
  );
}
```

## Three bugs that sneak in

@use cards

- :file-text: Parsed JSON body: Re-serializing changes bytes and breaks HMAC
- :clock: No timestamp check: Replayed old events get accepted again
- :circle-x: Using === compare: Leaks timing hints instead of timingSafeEqual

## Production webhook checklist

@use checklist
@background plain

- [x] Read raw request bytes before JSON parsing
- [x] Compare HMAC digests with timingSafeEqual
- [ ] Reject timestamps older than five minutes
- [ ] Return 200 fast and process asynchronously

## Trust the **signature**, not the IP

@use title
@background field

Verify bytes, check freshness, and enqueue work before returning 200 OK.

@button Save for your next integration

```caption
Webhooks are public HTTP endpoints anyone can hit. Verify the HMAC over the exact raw request bytes, use constant-time comparison, check the timestamp against replay attacks, and return 200 immediately while a worker processes the event.

#webhooks #security #nodejs #backend
```
