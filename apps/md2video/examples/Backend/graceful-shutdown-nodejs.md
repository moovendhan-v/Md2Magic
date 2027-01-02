---
app: md2video
version: 1
title: Graceful shutdown in Node.js
format: wide
theme: dark
accent: "#16a34a"
transition: push
voice: bf_emma
music: none
---

# Graceful shutdown in Node.js

@use title

Stop returning 502 errors on every container restart

@say During every rolling deploy, orchestrators send SIGTERM before killing old containers. Ignoring it drops active requests mid-flight.

## Catch SIGTERM and drain

@use code

```ts server.ts
const server = app.listen(3000);

process.on("SIGTERM", () => {
  shuttingDown = true;
  server.close(async () => {
    await db.pool.end();
    await redis.quit();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 15000).unref();
});
```

@say Flip readiness to unhealthy first, stop accepting new sockets with server.close, then close database and Redis pools cleanly.

## Shutdown sequence

@use steps

1. Orchestrator removes pod from load balancer.
2. SIGTERM arrives and readiness returns 503.
3. In-flight requests finish and pools close.
4. Process exits 0 before the force-kill timer.

@say Give the shutdown hook a hard timeout shorter than Kubernetes' terminationGracePeriodSeconds so stuck sockets cannot hang forever.

## Deploy check

@use checklist

- [x] Listen for SIGTERM and SIGINT
- [x] Readiness probe fails immediately on shutdown
- [ ] Close DB and queue consumers after HTTP drains
- [ ] Keep force-exit fallback under grace period

@say Test graceful shutdown locally by sending a slow request and pressing Ctrl+C halfway through.
