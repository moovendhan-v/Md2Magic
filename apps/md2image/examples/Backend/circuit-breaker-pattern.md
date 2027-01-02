---
app: md2image
version: 1
title: Circuit breaker pattern explained
sizes: carousel
theme: dark
accent: "#f59e0b"
background: dots
font: bold
---

# Stop cascading failures<br>with a **circuit breaker**

@use title
@label Resilience

When one slow dependency drags down your entire API

## The three breaker states

@use diagram

```md2arch
diagram flowchart
direction right

closed "Closed" [icon: check, shape: pill]
open "Open" [icon: alert, shape: pill]
half "Half-Open" [icon: clock, shape: pill]

1. closed -> open : Error rate spikes
2. open -> half : Cooldown ends
3. half -> closed : Probe succeeds
```

## What each state does

@use cards
@background plain

- :circle-check: Closed: Calls flow normally while tracking error rate
- :circle-x: Open: Fails fast immediately with zero upstream wait
- :refresh-cw: Half-open: Lets one probe call test if recovery happened

## Guard an external call

@use code

```ts breaker.ts
async function callPartner(req: Req) {
  if (breaker.isOpen()) {
    return fallbackResponse();
  }
  try {
    const res = await fetchWithTimeout(req, 800);
    breaker.recordSuccess();
    return res;
  } catch (err) {
    breaker.recordFailure();
    throw err;
  }
}
```

## Timeouts vs retries vs breaker

@use compare
@background plain

| Pattern | Solves | Watch out for |
| --- | --- | --- |
| Timeout | Hung sockets | Too long blocks pools |
| Retry | Rare blips | Retry storms |
| Breaker | Outages | Needs fallback |

## Fail fast, **recover calmly**

@use title
@background field

Pair short timeouts with a circuit breaker so one outage stays contained.

@button Save for distributed systems prep

```caption
Without a circuit breaker, a slow payment or email service ties up every worker thread until your entire API stops responding. Opening the circuit fails fast and gives the downstream service room to recover.

#systemdesign #backend #microservices #resilience
```
