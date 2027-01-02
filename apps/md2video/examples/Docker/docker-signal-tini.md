---
app: md2video
version: 1
title: Fix PID 1 Signal Handling in Docker
format: wide
theme: dark
accent: "#90e723"
transition: dip
voice: af_heart
music: none
---

# Fix PID 1 Signal Handling in Docker

@use title

Use tini or exec-form CMD so Ctrl+C stops containers fast

@say Avoid shell-form CMD so SIGTERM reaches your Node or Python process instead of hanging 10 seconds.

## Key points to watch

@use cards

- :save: Shell swallows signals: CMD npm start traps SIGTERM
- :file-text: Zombie reaping: Add --init or tini for subprocesses
- :activity: Fast stops: Zero 10-second SIGKILL wait

@say Shell swallows signals, CMD npm start traps SIGTERM
@say Zombie reaping, Add --init or tini for subprocesses
@say Fast stops, Zero 10-second SIGKILL wait

## Practical example

@use code

```dockerfile
# Good: exec form passes SIGTERM directly
CMD ["node", "dist/server.js"]
```

@say Use tini or exec-form CMD so Ctrl+C stops containers fast

## Rollout checklist

@use checklist

- [x] Shell swallows signals verified in staging
- [ ] Zombie reaping verified in staging
- [ ] Fast stops verified in staging

@say Confirm shell swallows signals and zombie reaping before shipping.
