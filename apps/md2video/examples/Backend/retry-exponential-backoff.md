---
app: md2video
version: 1
title: Retry with backoff and jitter
format: square
theme: dark
accent: "#10b981"
transition: slide
voice: bf_emma
music: none
---

# Retry with backoff and jitter

@use title

Immediate retries turn a small blip into an outage

@say If ten thousand clients retry a failing API every second at the same time, they crush the recovering service all over again.

## Implement capped jitter

@use code

```ts retry.ts
async function withRetry<T>(fn: () => Promise<T>, tries = 4) {
  for (let i = 0; i < tries; i++) {
    try { return await fn(); } catch (err) {
      if (i === tries - 1) throw err;
      const cap = Math.min(8000, 200 * 2 ** i);
      const wait = Math.random() * cap;
      await new Promise((r) => setTimeout(r, wait));
    }
  }
}
```

@say Multiplying delay by two spaces out attempts, and multiplying by Math.random spreads every client across the window.

## Retry only what is safe

@use versus

### Safe to retry

- 502, 503, 504 timeouts
- 429 with Retry-After
- Idempotent GET / PUT calls

### Never retry blindly

- 400 validation errors
- 401 or 403 auth failures
- Non-idempotent POST charges

@say Respect the Retry-After header on 429 responses and pair retries with idempotency keys for writes.
