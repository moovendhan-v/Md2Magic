---
app: md2video
version: 1
title: Handle Slow Tasks with 202 Accepted
format: square
theme: light
accent: "#b80f8e"
transition: slide
voice: bm_george
music: none
---

# Handle Slow Tasks with 202 Accepted

@use title

Avoid HTTP timeouts on exports, reports, and builds

@say Return 202 Accepted immediately with a job status URL instead of holding sockets open for minutes.

## Practical example

@use code

```http
202 Accepted
Location: /v1/jobs/job_89

{ "id": "job_89", "status": "queued" }
```

@say Avoid HTTP timeouts on exports, reports, and builds

## Step by step

@use steps

1. Fast response: Baseline current behavior first.
2. Poll or webhook: Make the smallest safe change.
3. Expiry: Monitor after rollout.

@say Start by checking fast response.
@say Apply poll or webhook carefully.
@say Finish with expiry and watch metrics.

## Remember this

@use cards

- :database: Fast response: Frees API workers immediately
- :server: Poll or webhook: Let client check status URL
- :network: Expiry: Clean up finished job records automatically

@say Fast response, Frees API workers immediately
@say Poll or webhook, Let client check status URL
@say Expiry, Clean up finished job records automatically
