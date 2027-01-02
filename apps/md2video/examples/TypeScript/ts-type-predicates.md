---
app: md2video
version: 1
title: Write Clean Custom Type Guards
format: wide
theme: dark
accent: "#e3b645"
transition: dip
voice: am_michael
music: none
---

# Write Clean Custom Type Guards

@use title

Teach TypeScript how to narrow filtered arrays safely

@say Return value is Type predicates so .filter() drops nullish entries with accurate narrowed types.

## Key points to watch

@use cards

- :refresh-cw: Clean arrays: Users list becomes User[] not (User|null)[]
- :eye: Keep honest: Verify runtime check matches predicate
- :tag: Prefer TS 5.5+: Automatic inferred predicates where supported

@say Clean arrays, Users list becomes User[] not (User|null)[]
@say Keep honest, Verify runtime check matches predicate
@say Prefer TS 5.5+, Automatic inferred predicates where supported

## Practical example

@use code

```ts
const isDefined = <T>(v: T | null | undefined): v is T =>
  v !== null && v !== undefined;
```

@say Teach TypeScript how to narrow filtered arrays safely

## Rollout checklist

@use checklist

- [x] Clean arrays verified in staging
- [ ] Keep honest verified in staging
- [ ] Prefer TS 5.5+ verified in staging

@say Confirm clean arrays and keep honest before shipping.
