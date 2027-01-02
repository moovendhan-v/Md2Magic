---
app: md2video
version: 1
title: Separate /livez from /readyz Endpoints
format: tall
theme: dark
accent: "#d945d3"
transition: zoom
voice: am_michael
music: none
---

# Separate /livez from /readyz Endpoints

@use title

Give orchestrators truthful signals without restart loops

@say Keep /livez lightweight for process health and /readyz checking essential downstream connections.

## Why it matters

@use cards

- :tag: Fast /livez: Must never touch external databases
- :database: Strict /readyz: Fails cleanly when DB or shutdown active
- :server: Protect metrics: Do not leak internal secrets in response

@say Fast /livez, Must never touch external databases
@say Strict /readyz, Fails cleanly when DB or shutdown active
@say Protect metrics, Do not leak internal secrets in response

## Quick snippet

@use code

```ts
app.get("/livez", (_req, res) => res.send("ok"));
app.get("/readyz", async (_req, res) => {
  await db.ping(); res.send("ready");
});
```

@say Keep /livez lightweight for process health and /readyz checking essential downstream connections.

## The takeaway

@use words

Give orchestrators truthful signals without restart loops

@say Keep separate /livez from /readyz endpoints simple, repeatable, and verified in CI.
