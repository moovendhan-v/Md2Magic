---
app: md2video
version: 1
title: Stop exhausting Postgres connections
format: wide
theme: dark
accent: "#1e40af"
transition: slide
voice: am_michael
music: none
---

# Stop exhausting Postgres connections

@use title

Put a connection pooler between app replicas and Postgres

@say Every PostgreSQL connection forks a backend process consuming RAM. When app containers or Lambdas spike, they quickly hit max_connections.

## Multiplex connections safely

@use diagram

```md2arch
diagram architecture
direction right

app1 "API Pods" [icon: k8s-pod]
app2 "Lambdas" [icon: aws-lambda]
pool "PgBouncer / RDS Proxy" [icon: server]
db "PostgreSQL" [icon: postgres]

1. app1 -> pool : Hundreds of client sockets
2. app2 -> pool : Burst connections
3. pool -> db : Small shared DB pool
```

@say App instances hold lightweight client connections to the pooler.
@step 1: API pods reuse pooled sockets without hammering Postgres startup.
@step 2: Serverless bursts queue cleanly instead of failing with connection errors.
@step 3: Postgres runs comfortably with a small, predictable number of real backends.

## Transaction vs session pooling

@use compare

| Mode | Best for | Watch out for |
| --- | --- | --- |
| Session | Legacy apps | Holds slot when idle |
| Transaction | APIs & Lambdas | Avoid session-level SET |
| Statement | Read-only SQL | No multi-line transactions |

@say Transaction pooling gives the highest reuse because connections return to the pool right after COMMIT.

## Pooling checklist

@use checklist

- [x] Size pool below DB max_connections
- [x] Set idle_in_transaction_session_timeout
- [ ] Disable unnamed prepared statements if incompatible
- [ ] Monitor waiting client count

@say Set an idle-in-transaction timeout so one stuck request never locks a pooled connection.
