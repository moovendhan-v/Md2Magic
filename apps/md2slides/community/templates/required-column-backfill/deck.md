<!-- layout: center -->
^ Database migration
# Add a required column in stages
Keep orders flowing while older rows catch up
---
## Old writers need a transition
:::flow style=steps
- plus | Expand | Add a nullable currency column
- pencil | Deploy | Write currency for every new order
- magnifying-glass | Check | Find any remaining old writers
:::
Note: During rollout readers tolerate missing currency. Check background imports as well as the main service. Wait for old writers to drain before tightening the rule.
---
## Backfill small ranges from trusted data
```sql batch.sql
UPDATE orders AS o
SET currency = p.currency
FROM payments AS p
WHERE o.payment_id = p.id
  AND o.id >= $1 AND o.id < $2
  AND o.currency IS NULL;
```
Note: This example assumes a single authoritative payment per order. Commit one range at a time and save progress after commit. Investigate missing payments separately.
---
## Let production decide the pace
| Signal | Action |
| --- | --- |
| Replica lag rises | Pause and let replicas catch up |
| Order writes slow down | Shrink the next batch |
| Missing source currency | Queue for manual reconciliation |
Note: Agree on thresholds with the on-call team before starting. A pause leaves the service running on its compatible reader.
---
## Validate before enforcing the final rule
```sql migration.sql
ALTER TABLE orders ADD CONSTRAINT currency_present
  CHECK (currency IS NOT NULL) NOT VALID;

ALTER TABLE orders VALIDATE CONSTRAINT currency_present;

ALTER TABLE orders ALTER COLUMN currency SET NOT NULL;
```
Note: Run each step in its own transaction with a short lock timeout. The check blocks new nulls immediately. A validated check lets modern PostgreSQL avoid a second table scan during SET NOT NULL. Brief exclusive locks still apply.
---
## Test both sides of the constraint
### Must succeed
- A new order supplies a currency.
- An old order reads its original currency.
|||
### Must fail
- An insert omits currency.
- An update replaces currency with null.
Note: Run these cases against a staging copy. Before removing the read fallback, verify that no production rows are missing currency.
---
<!-- layout: statement -->
# Enforce only what every writer can supply
