<!-- layout: center -->
^ Worker reliability
# One purchase earned points twice
Making a rewards consumer safe to retry
---
## The crash happens after commit
:::flow style=pipeline
- envelope | Receive | Purchase P42
- database | Commit | Add 20 points
- warning | Crash | No acknowledgement
- arrow-clockwise | Redeliver | Same purchase
:::
Note: In an at-least-once queue the broker can send the same message again. Moving the acknowledgement before the commit risks losing points instead.
---
## Identify the purchase across retries
:::cards cols=3
- receipt | Purchase ID | Stays the same across deliveries
- users | Customer ID | One customer can buy twice
- clock | Attempt ID | Changes on every retry
:::
Note: Here each purchase earns one award. Use a unique purchase ID on the rewards ledger. If refunds are separate events, give them separate identities.
---
## Only new ledger rows earn points
```sql award.sql
WITH earned AS (
  INSERT INTO awards (purchase_id, user_id, points)
  VALUES ($1, $2, $3)
  ON CONFLICT (purchase_id) DO NOTHING
  RETURNING user_id, points
)
UPDATE accounts AS a
SET balance = a.balance + e.points
FROM earned AS e WHERE a.id = e.user_id;
```
Note: PostgreSQL runs this as one statement. Require a unique non-null purchase ID and a foreign key to an existing account. Acknowledge only after the transaction commits. External actions need their own delivery guarantees.
---
## Prove the balance survives redelivery
| Test from zero | Award rows | Balance |
| --- | --- | --- |
| P42 delivered twice | 1 | 20 |
| Two workers race on P42 | 1 | 20 |
| P42 and P43 each earn 20 | 2 | 40 |
Note: In the first test stop the worker immediately after commit and let the queue redeliver. Check both the ledger and the account after the retry.
---
<!-- layout: statement -->
# Count purchases once, however often messages arrive
