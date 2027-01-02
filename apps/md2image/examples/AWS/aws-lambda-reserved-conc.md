---
app: md2image
version: 1
title: Protect Downstream DBs with Lambda Concurrency
sizes: carousel, blog
theme: light
accent: "#c91d44"
background: corner
font: clean
---

# Protect Downstream DBs with Lambda **Concurrency**

@use title
@label AWS

Stop serverless spikes from DDoSing your own Postgres

## Copy-paste pattern

@use code
@background plain

```hcl
reserved_concurrent_executions = 25
```

## Three things to remember

@use cards

- :gauge: DB shield: Caps simultaneous sockets opened
- :clock: Guarantee floor: Reserves pool slice from account quota
- :refresh-cw: Queue excess: Pair with SQS to buffer overflow

## Before you ship

@use checklist
@background plain

- [x] DB shield checked
- [ ] Guarantee floor checked
- [ ] Queue excess checked

## Save this **AWS** note

@use title
@background field

Stop serverless spikes from DDoSing your own Postgres

@button Bookmark for later

```caption
Cap max parallel invocations with reserved concurrency so downstream pools never saturate.

Stop serverless spikes from DDoSing your own Postgres

#lambdareservedconcurrency #rdsprotection
```
