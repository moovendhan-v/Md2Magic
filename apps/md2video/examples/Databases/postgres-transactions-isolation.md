---
app: md2video
version: 1
title: Postgres isolation levels explained
format: square
theme: dark
accent: "#4f46e5"
transition: fade
voice: am_michael
music: none
---

# Postgres isolation levels explained

@use title

Stop subtle double-spend bugs with the right level

@say Two concurrent requests reading the same balance both think enough funds exist. Choosing the right transaction isolation stops silent data corruption.

## Compare the three levels

@use compare

| Level | Snapshot | Anomaly risk |
| --- | --- | --- |
| Read Committed | Per statement | Non-repeatable read |
| Repeatable Read | Per transaction | Write skew |
| Serializable | Full isolation | Serialization retry |

@say Read Committed is the default and sees newly committed rows on each statement.
@say Repeatable Read freezes one consistent snapshot for the whole transaction.
@say Serializable detects conflicting schedules and aborts one transaction so you can retry it cleanly.

## Lock the row explicitly

@use code

```sql transfer.sql
BEGIN;
SELECT balance
FROM accounts
WHERE id = $1
FOR UPDATE;
UPDATE accounts
SET balance = balance - $2
WHERE id = $1;
COMMIT;
```

@say For balances and inventory counters, SELECT FOR UPDATE locks just the target row until commit.

## Handle retry errors

@use cards

- :refresh-cw: SQLSTATE 40001: Always retry serialization failures in app code
- :clock: Keep transactions short: Never call external HTTP APIs inside BEGIN
- :circle-check: Test concurrency: Run parallel requests in integration tests

@say Never hold a database transaction open while waiting on Stripe or an email API.
