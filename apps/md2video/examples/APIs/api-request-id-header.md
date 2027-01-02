---
app: md2video
version: 1
title: Propagate X-Request-Id Everywhere
format: square
theme: dark
accent: "#d34a36"
transition: circle
voice: af_heart
music: none
---

# Propagate X-Request-Id Everywhere

@use title

Trace support tickets straight to exact server logs

@say Accept or generate a request ID at ingress, echo it in responses, and attach it to every log line.

## Practical example

@use code

```ts
const reqId = req.headers["x-request-id"] || crypto.randomUUID();
res.setHeader("X-Request-Id", reqId);
```

@say Trace support tickets straight to exact server logs

## Step by step

@use steps

1. Support superpower: Baseline current behavior first.
2. Forward downstream: Make the smallest safe change.
3. Validate input: Monitor after rollout.

@say Start by checking support superpower.
@say Apply forward downstream carefully.
@say Finish with validate input and watch metrics.

## Remember this

@use cards

- :save: Support superpower: Users paste ID from error UI
- :file-text: Forward downstream: Pass to internal service calls
- :activity: Validate input: Cap length and charset before logging

@say Support superpower, Users paste ID from error UI
@say Forward downstream, Pass to internal service calls
@say Validate input, Cap length and charset before logging
