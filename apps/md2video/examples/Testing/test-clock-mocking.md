---
app: md2video
version: 1
title: Eliminate Flaky Time Tests with Fake Clocks
format: square
theme: light
accent: "#1f45c7"
transition: slide
voice: bm_george
music: none
---

# Eliminate Flaky Time Tests with Fake Clocks

@use title

Freeze system time instead of testing against live Date.now()

@say Inject clocks or use fake timers so expiry, billing, and midnight tests pass every day of the year.

## Practical example

@use code

```ts
vi.useFakeTimers();
vi.setSystemTime(new Date("2026-11-01T23:59:59Z"));
```

@say Freeze system time instead of testing against live Date.now()

## Step by step

@use steps

1. No midnight bugs: Baseline current behavior first.
2. Instant waits: Make the smallest safe change.
3. Always restore: Monitor after rollout.

@say Start by checking no midnight bugs.
@say Apply instant waits carefully.
@say Finish with always restore and watch metrics.

## Remember this

@use cards

- :eye: No midnight bugs: Same result in every timezone
- :tag: Instant waits: Fast-forward 24h TTL in 1ms
- :database: Always restore: Call vi.useRealTimers() in afterEach

@say No midnight bugs, Same result in every timezone
@say Instant waits, Fast-forward 24h TTL in 1ms
@say Always restore, Call vi.useRealTimers() in afterEach
