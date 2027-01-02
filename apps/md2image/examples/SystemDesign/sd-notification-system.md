---
app: md2image
version: 1
title: Design a Multi-Channel Notification Pipeline
sizes: github, blog
theme: light
accent: "#b51c2a"
background: gradient
font: narrow
---

# Design a Multi-Channel Notification **Pipeline**

@use title
@label SystemDesign

Decouple email, SMS, and push behind provider workers

## Key takeaways

@use cards
@background plain

- :server: Idempotent send: Never text the same OTP twice
- :network: Quiet hours: Respect user timezone & opt-out flags
- :save: Provider swap: Abstract SES/Twilio behind small adapter

## Quick reference

@use code

```text
API -> DB/Prefs -> Fan-out queues -> Email | SMS | Push workers
```

## Action checklist

@use checklist
@background plain

- [x] Idempotent send checked
- [ ] Quiet hours checked
- [ ] Provider swap checked

## Save this **SystemDesign** note

@use title
@background field

Decouple email, SMS, and push behind provider workers

@button Bookmark for later

```caption
Validate preferences once, fan out per channel queue, retry failures, and cap spam rates.

Decouple email, SMS, and push behind provider workers

#notificationsystem #systemdesign
```
