---
app: md2video
version: 1
title: Solve dual writes with the outbox pattern
format: wide
theme: dark
accent: "#9333ea"
transition: fade
voice: am_michael
music: none
---

# Solve dual writes with the outbox pattern

@use title

Never commit a database row and hope the queue publish works

@say Writing to Postgres and publishing to SQS or Kafka are two separate network calls. If the process crashes between them, your system goes out of sync.

## Write row and event together

@use diagram

```md2arch
diagram architecture
direction right

api "Orders API" [icon: nodejs]
db "Postgres (Order + Outbox)" [icon: postgres]
relay "Outbox Relay" [icon: server]
bus "SQS / Kafka" [icon: kafka]

1. api -> db : Single ACID transaction
2. relay -> db : Poll unpublished rows
3. relay -> bus : Publish & mark sent
```

@say Save the business row and the outgoing event row inside one atomic database transaction.
@step 1: Either both rows commit together or neither exists.
@step 2: A background relay reads pending outbox rows reliably.
@step 3: It publishes to the broker and marks the row sent.

## Atomic SQL transaction

@use code

```sql outbox.sql
BEGIN;
INSERT INTO orders (id, total_cents)
VALUES ($1, $2);

INSERT INTO outbox (id, topic, payload)
VALUES ($3, 'order.created', $4);
COMMIT;
```

@say Consumers must still be idempotent because a crash after publish can deliver the same event twice.

## Key reliability checks

@use checklist

- [x] Business write and outbox row share one transaction
- [x] Partial index covers unpublished outbox rows
- [ ] Consumers deduplicate by event ID
- [ ] Old published rows archived on a schedule

@say The outbox pattern trades a tiny relay loop for rock-solid consistency without distributed two-phase commit.
