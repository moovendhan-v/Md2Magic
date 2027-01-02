---
app: md2video
version: 1
title: When to Use Map Over Plain Objects
format: tall
theme: light
accent: "#a21164"
transition: zoom
voice: bm_george
music: none
---

# When to Use Map Over Plain Objects

@use title

Pick Map for dynamic keys, non-string keys, and deletes

@say Use plain objects for JSON records and Map for frequent additions, deletions, or dynamic keys.

## Why it matters

@use cards

- :check: No prototype trap: Safe with key 'toString' or '__proto__'
- :circle-check: Any key type: Objects and numbers stay un-stringified
- :layers: Fast size: O(1) .size instead of Object.keys().length

@say No prototype trap, Safe with key 'toString' or '__proto__'
@say Any key type, Objects and numbers stay un-stringified
@say Fast size, O(1) .size instead of Object.keys().length

## Quick snippet

@use code

```js
const cache = new Map();
cache.set(userId, profile);
cache.size; // O(1)
```

@say Use plain objects for JSON records and Map for frequent additions, deletions, or dynamic keys.

## The takeaway

@use words

Pick Map for dynamic keys, non-string keys, and deletes

@say Keep when to use map over plain objects simple, repeatable, and verified in CI.
