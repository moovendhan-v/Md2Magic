---
app: md2image
version: 1
title: Server-Sent Events Wire Format Cheat Sheet
sizes: linkedin, x
theme: dark
accent: "#43cedb"
background: plain
font: mono
---

# Server-Sent Events Wire Format Cheat **Sheet**

@use title
@label APIs

Build real-time streams with four plain-text lines

## Step by step

@use steps
@background dots

1. Auto resume: Browser sends Last-Event-ID on reconnect
2. Heartbeat ping: Emit ': ping\n\n' to keep proxies open
3. Plain HTTP: Works through standard auth and CORS

## At a glance

@use code

```text
id: 42
event: build.step
data: {"ok":true}
```

## Quick check

@use checklist
@background dots

- [x] Auto resume checked
- [ ] Heartbeat ping checked
- [ ] Plain HTTP checked

## Keep it **simple**

@use punch

```caption
SSE needs no custom library — just text/event-stream with id, event, data, and double newline.

Build real-time streams with four plain-text lines

#ssewireformat #lasteventid #streaming
```
