---
app: md2video
version: 1
title: Test Real Postgres with Testcontainers
format: tall
theme: dark
accent: "#d94e45"
transition: push
voice: am_michael
music: none
---

# Test Real Postgres with Testcontainers

@use title

Catch SQL constraint and migration bugs mocks never see

@say Spin up a disposable real PostgreSQL container inside integration tests instead of mocking SQL.

## Why it matters

@use cards

- :tag: Real engine: Verifies indexes, RLS, and locks
- :database: Clean state: Fresh container guarantees zero cross-talk
- :server: CI native: Works on standard Docker runners

@say Real engine, Verifies indexes, RLS, and locks
@say Clean state, Fresh container guarantees zero cross-talk
@say CI native, Works on standard Docker runners

## Quick snippet

@use code

```ts
const pg = await new PostgreSqlContainer("postgres:16").start();
const url = pg.getConnectionUri();
```

@say Spin up a disposable real PostgreSQL container inside integration tests instead of mocking SQL.

## The takeaway

@use words

Catch SQL constraint and migration bugs mocks never see

@say Keep test real postgres with testcontainers simple, repeatable, and verified in CI.
