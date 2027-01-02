---
app: md2video
version: 1
title: SSE vs WebSockets vs polling
format: wide
theme: light
accent: "#1d4ed8"
transition: wipe
voice: am_michael
music: none
---

# SSE vs WebSockets vs polling

@use title

Do not add WebSockets when the server only pushes updates

@say WebSockets are powerful for two-way chat and games, but they complicate proxies and reconnects. Many apps only need Server-Sent Events.

## Pick the simplest transport

@use compare

| Approach | Direction | Reconnect |
| --- | --- | --- |
| Polling | Client asks | Built in |
| SSE | Server to client | Built in |
| WebSocket | Both ways | Manual |

@say SSE runs over plain HTTP with automatic browser reconnection and Last-Event-ID resume built right in.

## Stream events with SSE

@use code

```ts stream.ts
res.setHeader("Content-Type", "text/event-stream");
res.setHeader("Cache-Control", "no-cache");
res.setHeader("Connection", "keep-alive");

res.write(`data: ${JSON.stringify({ step: "done" })}\n\n`);
```

@say Standard HTTP auth cookies, load balancers, and CDNs work with SSE out of the box.

## When to pick each

@use cards

- :refresh-cw: Short polling: Slow dashboards updating every 30 seconds
- :activity: SSE: AI token streams, notifications, and live build logs
- :network: WebSockets: Multiplayer apps, collaborative docs, and chat

@say Start with the simplest transport that satisfies your latency and direction needs.
