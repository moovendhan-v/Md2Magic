---
app: md2image
version: 1
title: Always Forward Async Errors in Express
sizes: linkedin, x
theme: dark
accent: "#cf3098"
background: corner
font: bold
---

# Always Forward Async Errors in **Express**

@use title
@label Node

Prevent hung HTTP requests on rejected route handlers

## Step by step

@use steps
@background plain

1. Central handler: Return clean JSON without stack in prod
2. Log context: Include requestId, method, and route path
3. Never double-send: Check res.headersSent first

## At a glance

@use code

```text
Express 4 trap: rejected async throws unhandled promise
Express 5 fix:  auto-forwards rejections to (err, req, res, next)
```

## Quick check

@use checklist
@background plain

- [x] Central handler checked
- [ ] Log context checked
- [ ] Never double-send checked

## Keep it **simple**

@use punch

```caption
Upgrade to Express 5 or wrap Express 4 async routes so rejections reach error middleware.

Prevent hung HTTP requests on rejected route handlers

#express5asyncerror #middleware
```
