^ Postgres
# Cut the big table into months
Partitioning, when it helps and when it doesn't

---
^ How you notice
# Deleting is the first thing that hurts

:::stats
- 800 M | rows in events
- 6 h | to delete one old month
- 0 | bytes given back to the disk
:::

DELETE only marks rows as dead. The space comes back for new rows, not for the disk.

---
^ The idea
# One name in front, many tables behind

```mermaid
flowchart LR
  A[INSERT INTO events] --> P[events]
  P --> J[events_2027_01]
  P --> F[events_2027_02]
  P --> M[events_2027_03]
```

---
^ Making it
# The key decides where a row goes

```sql {3|5|8-9}
CREATE TABLE events (
  id bigint GENERATED ALWAYS AS IDENTITY,
  created_at timestamptz NOT NULL,
  payload jsonb,
  PRIMARY KEY (id, created_at)
) PARTITION BY RANGE (created_at);

CREATE TABLE events_2027_03 PARTITION OF events
  FOR VALUES FROM ('2027-03-01') TO ('2027-04-01');
```

---
^ What you win
# An old month goes in a blink

```sql {1|2}
ALTER TABLE events DETACH PARTITION events_2026_03 CONCURRENTLY;
DROP TABLE events_2026_03;
```

No long delete, no dead rows, and the disk space is really free.

---
^ Only with the key in the question
# Ask with the date, or read them all

| The question has | Postgres reads |
|---|---|
| created_at of one day | One partition |
| created_at of a quarter | Three partitions |
| Only user_id | An index in every partition |

Look for the partition names in EXPLAIN.

---
^ Be honest
# You may not need it

:::cards style=iconLeft cols=2
- check-circle | Good reasons | Old data is dropped by date. Questions nearly always name the date
- x-circle | Bad reasons | One slow query, a missing index, or a table of a few million rows
:::

---
^ Before it is live
# What people forget

:::list style=check
- Next month's partition is made by a job, not by hand
- An alarm rings when it is missing
- Unique constraints must contain the key
- The old table moves over in small batches
:::
