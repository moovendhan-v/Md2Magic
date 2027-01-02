---
app: md2video
version: 1
title: Replace print() with Structured Python Logging
format: tall
theme: dark
accent: "#2ee595"
transition: fade
voice: am_michael
music: none
---

# Replace print() with Structured Python Logging

@use title

Emit leveled, filterable logs instead of blind prints

@say Configure Python logging or structlog with JSON output so ops tools index every field.

## Why it matters

@use cards

- :server: Log levels: Turn DEBUG off cleanly in production
- :network: Timestamps built in: Every line carries context
- :save: No stdout flush bugs: Integrates with log collectors

@say Log levels, Turn DEBUG off cleanly in production
@say Timestamps built in, Every line carries context
@say No stdout flush bugs, Integrates with log collectors

## Quick snippet

@use code

```python
import logging
log = logging.getLogger(__name__)
log.info("order_paid", extra={"order_id": oid})
```

@say Configure Python logging or structlog with JSON output so ops tools index every field.

## The takeaway

@use words

Emit leveled, filterable logs instead of blind prints

@say Keep replace print() with structured python logging simple, repeatable, and verified in CI.
