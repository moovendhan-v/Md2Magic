---
app: md2video
version: 1
title: Share Auth & DB Sessions via FastAPI Depends
format: tall
theme: light
accent: "#53c91d"
transition: zoom
voice: bf_emma
music: none
---

# Share Auth & DB Sessions via FastAPI Depends

@use title

Keep endpoint functions focused purely on business logic

@say Inject authenticated users and scoped DB sessions cleanly with FastAPI dependency injection.

## Why it matters

@use cards

- :eye: Testable: Override dependencies cleanly in pytest
- :tag: Auto cleanup: Yield dependencies close DB sessions
- :database: OpenAPI synced: Documents auth headers automatically

@say Testable, Override dependencies cleanly in pytest
@say Auto cleanup, Yield dependencies close DB sessions
@say OpenAPI synced, Documents auth headers automatically

## Quick snippet

@use code

```python
@app.get("/me")
def me(user: User = Depends(require_user)):
    return user
```

@say Inject authenticated users and scoped DB sessions cleanly with FastAPI dependency injection.

## The takeaway

@use words

Keep endpoint functions focused purely on business logic

@say Keep share auth & db sessions via fastapi depends simple, repeatable, and verified in CI.
