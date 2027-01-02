---
app: md2video
version: 1
title: Avoid Swallowing Errors in catch
format: tall
theme: light
accent: "#20b1a6"
transition: fade
voice: bm_george
music: none
---

# Avoid Swallowing Errors in catch

@use title

Always rethrow or log context inside catch blocks

@say Empty catch blocks hide outages and turn clear crashes into mysterious downstream state bugs.

## Why it matters

@use cards

- :file-text: Fail visible: Silent failures cost hours to debug
- :activity: Preserve cause: Use new Error('msg', { cause: err })
- :check: Cleanup in finally: Always close files and locks

@say Fail visible, Silent failures cost hours to debug
@say Preserve cause, Use new Error('msg', { cause, err })
@say Cleanup in finally, Always close files and locks

## Quick snippet

@use diff

```diff
-try { await save(); } catch {}
+try { await save(); } catch (err) {
+  logger.error({ err, op: "save" }); throw err;
+}
```

@say Empty catch blocks hide outages and turn clear crashes into mysterious downstream state bugs.

## The takeaway

@use words

Always rethrow or log context inside catch blocks

@say Keep avoid swallowing errors in catch simple, repeatable, and verified in CI.
