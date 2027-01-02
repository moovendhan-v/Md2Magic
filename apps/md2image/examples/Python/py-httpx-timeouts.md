---
app: md2image
version: 1
title: Always Set Timeouts on Python HTTP Calls
sizes: story, instagram
theme: dark
accent: "#e89e2c"
background: grid
font: mono
---

# Always Set Timeouts on Python HTTP **Calls**

@use title
@label Python

Prevent requests and httpx calls from hanging workers forever

## Step by step

@use steps
@background plain

1. requests trap: Default timeout is literally infinite!
2. Reuse client: Share AsyncClient pool for keep-alive
3. Handle errors: Catch httpx.TimeoutException explicitly

## At a glance

@use code

```python
httpx.get(url, timeout=httpx.Timeout(3.0))
```

## Quick check

@use checklist
@background plain

- [x] requests trap checked
- [ ] Reuse client checked
- [ ] Handle errors checked

## Keep it **simple**

@use punch

```caption
Unlike defaults in requests, always pass explicit connect and read timeouts.

Prevent requests and httpx calls from hanging workers forever

#httpxtimeout #pythonrequestshang
```
