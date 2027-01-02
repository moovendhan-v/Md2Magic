---
app: md2image
version: 1
title: HTTP status codes done right
sizes: linkedin, carousel
theme: light
accent: "#0f766e"
background: paper
font: clean
---

# Stop returning **200 OK**<br>for every error

@use title
@label REST APIs

HTTP status codes tell clients, proxies, and monitors what happened

## Match errors to the right code

@use compare
@background plain

| Code | Meaning | Client action |
| --- | --- | --- |
| 400 | Bad input | Fix payload |
| 401 | Not signed in | Authenticate |
| 403 | No permission | Do not retry |
| 409 | State conflict | Refresh & retry |
| 429 | Rate limited | Wait Retry-After |

## Four codes developers mix up

@use cards

- :user: 401 Unauthorized: Missing or invalid login token
- :lock: 403 Forbidden: Logged in, but not allowed here
- :clock: 422 Unprocessable: Valid JSON, failed business rule
- :refresh-cw: 503 Unavailable: Temporary outage, safe to retry

## Return structured error JSON

@use code
@background grid

```json error.json
{
  "status": 422,
  "code": "INVALID_COUPON",
  "message": "Coupon expired on May 1.",
  "requestId": "req_9f2a1c"
}
```

## Roll out consistent errors

@use steps

1. Define one shared error shape across endpoints.
2. Map domain errors to exact HTTP status codes.
3. Attach a requestId so logs match user reports.
4. Keep internal stack traces out of responses.

## Let monitoring **work for you**

@use title
@background field

Real 4xx and 5xx codes make dashboards, retries, and alerts accurate automatically.

@button Share with your backend team

```caption
Returning 200 OK with `{ "error": true }` breaks HTTP caching, automatic retries, and uptime monitoring. Pick accurate status codes and pair them with a consistent error body.

#restapi #http #backend #webdev
```
