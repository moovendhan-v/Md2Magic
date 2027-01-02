---
app: md2video
version: 1
title: Safe short locks with Redis
format: tall
theme: dark
accent: "#991b1b"
transition: cut
voice: am_michael
music: none
---

# Safe short locks with Redis

@use title

Never delete another worker's lock by mistake

@say A naive Redis lock expires while worker A is paused. Worker B grabs it, and then worker A wakes up and deletes worker B's lock.

## Acquire with expiry and token

@use code

```ts lock.ts
const token = crypto.randomUUID();
const ok = await redis.set(
  "lock:invoice-run",
  token,
  { NX: true, EX: 30 }
);
if (!ok) return;
```

@say Set NX guarantees only one worker creates the key, EX guarantees it clears if the process crashes, and the random token proves ownership.

## Release atomically with Lua

@use code

```lua unlock.lua
if redis.call("get", KEYS[1]) == ARGV[1] then
  return redis.call("del", KEYS[1])
else
  return 0
end
```

@say Checking and deleting inside one Lua script runs atomically in Redis so you only remove your own lock.

## Lock rules to remember

@use checklist

- [x] Always set an expiry (EX)
- [x] Store a unique owner token
- [ ] Release with an atomic compare-and-delete
- [ ] Make the underlying job idempotent anyway

@say Treat Redis locks as optimization guards, and keep your job safe if two workers ever overlap.
