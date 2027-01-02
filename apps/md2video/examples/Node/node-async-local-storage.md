---
app: md2video
version: 1
title: Carry requestId via AsyncLocalStorage
format: tall
theme: light
accent: "#29b341"
transition: fade
voice: bf_emma
music: none
---

# Carry requestId via AsyncLocalStorage

@use title

Stop threading ctx through ten layers of function params

@say Store request IDs and tenant context in AsyncLocalStorage so loggers read them automatically.

## Why it matters

@use cards

- :layers: Automatic context: Works across nested async/await calls
- :gauge: Cleaner APIs: Keeps service signatures focused on domain
- :clock: Pair Pino: Mixin injects reqId into every JSON log line

@say Automatic context, Works across nested async/await calls
@say Cleaner APIs, Keeps service signatures focused on domain
@say Pair Pino, Mixin injects reqId into every JSON log line

## Quick snippet

@use code

```ts
import { AsyncLocalStorage } from "node:async_hooks";
export const ctx = new AsyncLocalStorage<{ reqId: string }>();
```

@say Store request IDs and tenant context in AsyncLocalStorage so loggers read them automatically.

## The takeaway

@use words

Stop threading ctx through ten layers of function params

@say Keep carry requestid via asynclocalstorage simple, repeatable, and verified in CI.
