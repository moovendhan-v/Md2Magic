---
app: md2video
version: 1
title: Always Propagate gRPC Deadlines
format: tall
theme: dark
accent: "#14a6e1"
transition: fade
voice: af_heart
music: none
---

# Always Propagate gRPC Deadlines

@use title

Cancel downstream RPC work the instant callers give up

@say Set explicit deadlines on every gRPC call so wasted work stops across the whole call tree.

## Why it matters

@use cards

- :circle-check: Propagated automatically: Downstreams see remaining time
- :layers: Check canceled: Stop DB work once context expires
- :gauge: Avoid defaults: Never make unbounded RPC calls

@say Propagated automatically, Downstreams see remaining time
@say Check canceled, Stop DB work once context expires
@say Avoid defaults, Never make unbounded RPC calls

## Quick snippet

@use code

```ts
const deadline = new Date(Date.now() + 2000);
client.getOrder({ id }, { deadline }, cb);
```

@say Set explicit deadlines on every gRPC call so wasted work stops across the whole call tree.

## The takeaway

@use words

Cancel downstream RPC work the instant callers give up

@say Keep always propagate grpc deadlines simple, repeatable, and verified in CI.
