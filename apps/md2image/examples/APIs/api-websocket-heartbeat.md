---
app: md2image
version: 1
title: Keep WebSockets Alive with Ping/Pong
sizes: instagram, linkedin
theme: light
accent: "#b80f78"
background: dots
font: narrow
---

# Keep WebSockets Alive with **Ping/Pong**

@use title
@label APIs

Detect silently dropped mobile connections fast

## Key takeaways

@use cards
@background plain

- :refresh-cw: Mobile reality: Phones drop silently entering elevators
- :eye: Auth expiry: Re-check session status periodically
- :tag: Backoff client: Add jitter on reconnect after outage

## Quick reference

@use code

```text
Every 30s -> server sends ping
No pong received -> terminate socket & clean room state
```

## Action checklist

@use checklist
@background plain

- [x] Mobile reality checked
- [ ] Auth expiry checked
- [ ] Backoff client checked

## Save this **APIs** note

@use title
@background field

Detect silently dropped mobile connections fast

@button Bookmark for later

```caption
Send periodic heartbeat pings so zombie sockets clear instead of leaking server memory.

Detect silently dropped mobile connections fast

#websocketheartbeat #pingpong #zombiesocket
```
