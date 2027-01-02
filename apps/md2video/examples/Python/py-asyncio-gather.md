---
app: md2video
version: 1
title: Run Async I/O Concurrently with gather
format: tall
theme: light
accent: "#971c24"
transition: fade
voice: bm_george
music: none
---

# Run Async I/O Concurrently with gather

@use title

Stop awaiting independent HTTP calls sequentially in Python

@say Use asyncio.gather or TaskGroup so multiple network calls overlap safely on the event loop.

## Why it matters

@use cards

- :check: Never block loop: Skip time.sleep and sync requests
- :circle-check: Use httpx.AsyncClient: Reuse pooled HTTP connections
- :layers: TaskGroup 3.11+: Cleaner cancellation on errors

@say Never block loop, Skip time.sleep and sync requests
@say Use httpx.AsyncClient, Reuse pooled HTTP connections
@say TaskGroup 3.11+, Cleaner cancellation on errors

## Quick snippet

@use code

```python
user, orders = await asyncio.gather(
    fetch_user(uid),
    fetch_orders(uid),
)
```

@say Use asyncio.gather or TaskGroup so multiple network calls overlap safely on the event loop.

## The takeaway

@use words

Stop awaiting independent HTTP calls sequentially in Python

@say Keep run async i/o concurrently with gather simple, repeatable, and verified in CI.
