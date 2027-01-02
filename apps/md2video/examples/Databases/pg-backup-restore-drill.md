---
app: md2video
version: 1
title: Test Database Backups by Restoring
format: tall
theme: dark
accent: "#e94994"
transition: fade
voice: am_michael
music: none
---

# Test Database Backups by Restoring

@use title

An untested backup is just an assumption

@say Schedule automated backup restores into a throwaway database and verify row counts and checksums.

## Why it matters

@use cards

- :gauge: Verify RPO/RTO: Time the real end-to-end restore
- :clock: Automate drill: Run monthly in isolated account
- :refresh-cw: Check app boot: Point smoke tests at restored copy

@say Verify RPO/RTO, Time the real end-to-end restore
@say Automate drill, Run monthly in isolated account
@say Check app boot, Point smoke tests at restored copy

## Quick snippet

@use terminal

```console
$ pg_restore --dbname=restore_test --no-owner backup.dump
```

@say Schedule automated backup restores into a throwaway database and verify row counts and checksums.

## The takeaway

@use words

An untested backup is just an assumption

@say Keep test database backups by restoring simple, repeatable, and verified in CI.
