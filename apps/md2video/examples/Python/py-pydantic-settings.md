---
app: md2video
version: 1
title: Validate Config with Pydantic Settings
format: square
theme: dark
accent: "#1f64e0"
transition: cut
voice: af_heart
music: none
---

# Validate Config with Pydantic Settings

@use title

Replace scattered os.getenv calls with typed startup config

@say Parse env vars into one validated BaseSettings class so missing secrets fail fast at boot.

## Practical example

@use code

```python
class Settings(BaseSettings):
    database_url: str
    jwt_secret: str
```

@say Replace scattered os.getenv calls with typed startup config

## Step by step

@use steps

1. Fail fast: Baseline current behavior first.
2. Auto casting: Make the smallest safe change.
3. Single source: Monitor after rollout.

@say Start by checking fail fast.
@say Apply auto casting carefully.
@say Finish with single source and watch metrics.

## Remember this

@use cards

- :activity: Fail fast: Crashes cleanly on missing required keys
- :check: Auto casting: Converts ports and booleans reliably
- :circle-check: Single source: Share across app and CLI scripts

@say Fail fast, Crashes cleanly on missing required keys
@say Auto casting, Converts ports and booleans reliably
@say Single source, Share across app and CLI scripts
