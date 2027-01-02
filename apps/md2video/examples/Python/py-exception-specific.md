---
app: md2video
version: 1
title: Catch Specific Exceptions, Not Bare except:
format: tall
theme: dark
accent: "#5414e1"
transition: zoom
voice: af_heart
music: none
---

# Catch Specific Exceptions, Not Bare except:

@use title

Never swallow KeyboardInterrupt or real programming bugs

@say Name the exact exception classes you expect so unexpected bugs crash loudly and visibly.

## Why it matters

@use cards

- :circle-check: Never bare except: Catches Ctrl+C and SystemExit too
- :layers: Keep traceback: Pass exc_info=True to logger
- :gauge: Chain cause: Raise CustomError(...) from exc

@say Never bare except, Catches Ctrl+C and SystemExit too
@say Keep traceback, Pass exc_info=True to logger
@say Chain cause, Raise CustomError(...) from exc

## Quick snippet

@use diff

```diff
-except:
+except (ValueError, KeyError) as exc:
+    log.warning("bad_payload", exc_info=exc)
```

@say Name the exact exception classes you expect so unexpected bugs crash loudly and visibly.

## The takeaway

@use words

Never swallow KeyboardInterrupt or real programming bugs

@say Keep catch specific exceptions, not bare except: simple, repeatable, and verified in CI.
