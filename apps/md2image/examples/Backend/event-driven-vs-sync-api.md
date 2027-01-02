---
app: md2image
version: 1
title: Sync HTTP vs Async Events
sizes: linkedin, x
theme: light
accent: "#4f46e5"
background: gradient
font: bold
---

# **Sync HTTP** vs<br>Async Events

@use title
@label System Design

Wait for an answer now, or hand off work and move on

## Compare both styles

@use compare
@background plain

| Factor | Sync HTTP | Async Events |
| --- | --- | --- |
| Caller needs reply now | yes | no |
| Failure coupling | Tight | Loose |
| Debugging flow | Linear | Needs tracing |
| Spike smoothing | Limited | Built in |

## Pick sync vs async

@use versus
@background plain

### Use sync HTTP

- Login & permission checks
- Immediate UI validation
- Reading data to display now

### Use async events

- Sending emails & invoices
- Video or PDF generation
- Syncing search indexes

## Golden rule

@use cards

- :clock: Keep user path short: Push slow side effects to a queue
- :eye: Trace everything: Carry a correlationId across hops

## Design with **clear seams**

@use title
@background field

Keep requests synchronous when users wait for the result; queue everything else.

@button Save for system design reviews

```caption
Every synchronous call chains your uptime to someone else's latency. Keep checks that must answer right now synchronous, and push slow side effects onto queues or event buses.

#systemdesign #architecture #backend #api
```
