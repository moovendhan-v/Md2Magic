---
app: md2image
version: 1
title: ACID properties in plain English
sizes: instagram, linkedin
theme: light
accent: "#3730a3"
background: gradient
font: bold
---

# **ACID** properties<br>in plain English

@use title
@label Databases

Four guarantees that keep bank transfers and orders trustworthy

## One payment, four rules

@use cards

- :circle-check: Atomicity: Debit and credit both succeed, or both roll back
- :layers: Consistency: Constraints like balance >= 0 always hold
- :lock: Isolation: Concurrent transfers never read half-done state
- :save: Durability: Committed rows survive a sudden power loss

## Spot ACID in real SQL

@use code
@background plain

```sql transfer.sql
BEGIN;
UPDATE wallets SET cents = cents - 500 WHERE id = 1;
UPDATE wallets SET cents = cents + 500 WHERE id = 2;
COMMIT;
```

## Why durability matters

@use points

- Writes hit the Write-Ahead Log (WAL) before COMMIT returns.
- Crash recovery replays committed WAL entries automatically.
- Backups and replicas protect against disk loss.

## Sanity check

@use checklist
@background plain

- [x] Wrap multi-row money changes in BEGIN/COMMIT
- [x] Enforce CHECK constraints in SQL, not just app code

## Trust the **transaction**

@use title
@background field

Push invariants into the database so concurrent bugs cannot corrupt real data.

@button Save for backend fundamentals

```caption
ACID sounds academic until two users check out at the same millisecond. Atomicity, Consistency, Isolation, and Durability are what keep balances, inventory, and orders exact under failure.

#databases #sql #backend #engineering
```
