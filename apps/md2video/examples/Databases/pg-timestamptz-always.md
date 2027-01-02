---
app: md2video
version: 1
title: Always Store TIMESTAMPTZ, Never TIMESTAMP
format: tall
theme: light
accent: "#6e169c"
transition: zoom
voice: bf_emma
music: none
---

# Always Store TIMESTAMPTZ, Never TIMESTAMP

@use title

End timezone drift bugs across global servers

@say Store UTC instants in TIMESTAMPTZ and format local time zones only at the presentation edge.

## Why it matters

@use cards

- :check: Instant vs wall: TIMESTAMPTZ converts safely to UTC
- :circle-check: Future dates: Keep local tz name separately for schedules
- :layers: JSON ISO: Emit 2026-11-01T10:00:00Z consistently

@say Instant vs wall, TIMESTAMPTZ converts safely to UTC
@say Future dates, Keep local tz name separately for schedules
@say JSON ISO, Emit 2026-11-01T10,00,00Z consistently

## Quick snippet

@use code

```sql
created_at TIMESTAMPTZ NOT NULL DEFAULT now()
```

@say Store UTC instants in TIMESTAMPTZ and format local time zones only at the presentation edge.

## The takeaway

@use words

End timezone drift bugs across global servers

@say Keep always store timestamptz, never timestamp simple, repeatable, and verified in CI.
