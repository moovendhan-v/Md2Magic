---
app: md2video
version: 1
title: Queue large exports
format: square
theme: light
accent: "#97510e"
transition: push
voice: frank
music: none
---

# Queue large exports

@use title

A design review for a reporting service

@say Our monthly report can take longer to generate than the browser can wait. Where should that work happen?

## The constraint

@use bars

| Example | Duration |
| --- | --- |
| Small report | 2 s |
| Gateway limit | 30 s |
| Large report | 90 s |

@say Consider these example timings.
@say Small reports finish in two seconds.
@say The gateway cuts off requests after thirty seconds.
@say A large report needs a minute and a half.

## Two designs on the table

@use compare

| Question | Inline | Queued |
| --- | --- | --- |
| First reply | File | Job ID |
| Long jobs | Timeout | Continue |
| Extra work | Little | Worker |

@say Inline exports give the user a file immediately when the report is small.
@say A queued job can finish after the original request ends.
@say That buys us time, but now we have to operate a worker and track job status.

## Decision for large reports

@use api

```api
POST /exports
{"period": "2026-03"}

202 Accepted
{
  "id": "r42",
  "status": "queued"
}
```

@say Save the export request in a durable jobs table.
@say Once the transaction commits, send back a job ID. Accepted means the work is still ahead.

## The background job

@use steps

1. Claim: Lease one queued job
2. Render: Write to a temporary file
3. Publish: Link the completed file

@say A worker claims the job with a lease it renews while working.
@say Each attempt writes to its own temporary file.
@say Only the current lease holder can mark the job ready and publish its link.

## Test the failure path

@use checklist

- [ ] Stop the worker mid-export
- [ ] Recover after the lease expires
- [ ] Return one complete report
- [ ] Reject access by another user

@say In a test environment, stop the worker before it publishes.
@say Start a replacement and check that it picks up the expired job.
@say Poll the status as the requester. Verify one final download with the expected row count.
@say Try the same job ID from another account. Access should be denied.
