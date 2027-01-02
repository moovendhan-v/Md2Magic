---
app: md2video
version: 1
title: Reuse TCP Sockets with Keep-Alive
format: square
theme: light
accent: "#1fc79c"
transition: circle
voice: bm_george
music: none
---

# Reuse TCP Sockets with Keep-Alive

@use title

Cut TLS handshake latency on outbound Node/Python calls

@say Reuse pooled HTTP connections across external API calls instead of opening fresh sockets each time.

## Practical example

@use code

```ts
const agent = new undici.Agent({ keepAliveTimeout: 30_000 });
```

@say Cut TLS handshake latency on outbound Node/Python calls

## Step by step

@use steps

1. Skip handshakes: Baseline current behavior first.
2. Bound sockets: Make the smallest safe change.
3. Close on shutdown: Monitor after rollout.

@say Start by checking skip handshakes.
@say Apply bound sockets carefully.
@say Finish with close on shutdown and watch metrics.

## Remember this

@use cards

- :eye: Skip handshakes: Reuses existing TLS sessions
- :tag: Bound sockets: Cap max connections per upstream host
- :database: Close on shutdown: Destroy pools cleanly on SIGTERM

@say Skip handshakes, Reuses existing TLS sessions
@say Bound sockets, Cap max connections per upstream host
@say Close on shutdown, Destroy pools cleanly on SIGTERM
