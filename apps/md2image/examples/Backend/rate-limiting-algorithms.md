---
app: md2image
version: 1
title: Rate limiting algorithms compared
sizes: carousel
theme: dark
accent: "#1d4ed8"
background: grid
font: bold
---

# Three **rate limiting**<br>algorithms compared

@use title
@label API design

Protect APIs from spikes without blocking real users

## Pick the right algorithm

@use compare
@background plain

| Algorithm | Memory | Burst handling |
| --- | --- | --- |
| Fixed window | Low | Edge spike 2x |
| Sliding log | High | Smooth |
| Token bucket | Low | Controlled burst |

## Peak burst allowed per window

@use bars

| Algorithm (100/min limit) | Requests |
| --- | --- |
| Fixed window boundary | 200 |
| Sliding window counter | 115 |
| Token bucket (burst 120) | 120 |

## Token bucket in 10 lines

@use code
@background plain

```ts limiter.ts
function allow(bucket: Bucket, now: number) {
  const elapsed = (now - bucket.updated) / 1000;
  bucket.tokens = Math.min(
    bucket.capacity,
    bucket.tokens + elapsed * bucket.refillRate
  );
  bucket.updated = now;
  if (bucket.tokens < 1) return false;
  bucket.tokens -= 1;
  return true;
}
```

## Return helpful limit headers

@use cards

- :gauge: RateLimit-Limit: Max requests per window
- :clock: Retry-After: Seconds before retrying 429
- :tag: Key choice: Limit by API key or user ID, not IP alone

## Keep your API **fair**

@use title
@background field

Start with a token bucket in Redis and always return HTTP 429 with Retry-After.

@button Save for your next API

```caption
Fixed window counters are simple, but a burst at 00:59 and 01:01 doubles your intended limit. Token buckets handle short bursts gracefully with almost zero memory.

Which rate limiter do you run in production?

#api #backend #systemdesign #redis
```
