---
app: md2video
version: 1
title: Event Loop: Microtasks vs Macrotasks
format: tall
theme: light
accent: "#194aae"
transition: fade
voice: bf_emma
music: none
---

# Event Loop: Microtasks vs Macrotasks

@use title

Predict Promise.then and setTimeout execution order

@say Understand call stack, microtask queue, and timer queue so async ordering bugs make instant sense.

## Why it matters

@use cards

- :database: Sync first: Call stack empties before queues run
- :server: Microtasks next: Promises drain before timers
- :network: Starvation risk: Infinite microtasks freeze UI

@say Sync first, Call stack empties before queues run
@say Microtasks next, Promises drain before timers
@say Starvation risk, Infinite microtasks freeze UI

## Quick snippet

@use code

```js
console.log("1");
setTimeout(() => console.log("2"), 0);
Promise.resolve().then(() => console.log("3"));
console.log("4"); // 1, 4, 3, 2
```

@say Understand call stack, microtask queue, and timer queue so async ordering bugs make instant sense.

## The takeaway

@use words

Predict Promise.then and setTimeout execution order

@say Keep event loop: microtasks vs macrotasks simple, repeatable, and verified in CI.
