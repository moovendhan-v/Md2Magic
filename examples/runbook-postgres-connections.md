---
app: md2docs
runbook: true
---
# Postgres is out of connections

The application logs `FATAL: sorry, too many clients already`, or `remaining connection slots are reserved`. New requests fail, while the database itself is still up.

This is for PostgreSQL 14 or later. You need `psql` and a role that is a superuser, or a member of `pg_read_all_stats` and `pg_signal_backend`. Write down what you see at each step: the notes become the timeline.

## Find out who holds the connections

Nothing in this part changes anything.

1. **Log in to the database.** Postgres keeps a few slots free for superusers, so this can work while the application is refused.

   ```bash
   psql -h <DB_HOST> -U <ADMIN_USER> -d postgres
   ```

   - Expect: the prompt `postgres=#` or `postgres=>`
   - If not: free a slot first. Stop one copy of the application, then try again

2. **See how full it is.**

   ```sql
   SELECT count(*) AS used, current_setting('max_connections') AS most
   FROM pg_stat_activity
   WHERE backend_type = 'client backend';
   ```

   - Expect: `used` is close to `most`
   - If not: the limit may be the one of a pooler or of a single role. Read [When it is not this](#when-it-is-not-this)

3. **See who holds them.**

   ```sql
   SELECT usename, application_name, client_addr, state, count(*)
   FROM pg_stat_activity
   WHERE backend_type = 'client backend'
   GROUP BY 1, 2, 3, 4
   ORDER BY 5 DESC
   LIMIT 20;
   ```

   Look at the first lines. Many connections that are `idle` point to pools that are too large. Many that are `idle in transaction` point to code that does not finish its work. Many that are `active` point to slow queries or locks.

   - Expect: one application or one state stands out

4. **See what has waited longest in an open transaction.**

   ```sql
   SELECT pid, usename, application_name, now() - xact_start AS open_for, wait_event_type, left(query, 80) AS query
   FROM pg_stat_activity
   WHERE state <> 'idle' AND xact_start IS NOT NULL AND pid <> pg_backend_pid()
   ORDER BY xact_start
   LIMIT 10;
   ```

   - Expect: transactions that are open for seconds, not for many minutes
   - If not: go to step 5. They are the ones to end first

## Get connections back

Tell the team what you are about to end. A transaction that is ended is rolled back, and the application sees an error.

5. **End transactions that do nothing.** This ends every session of this database that has been idle in a transaction for more than five minutes.

   ```sql
   SELECT pid, usename, pg_terminate_backend(pid) AS ended
   FROM pg_stat_activity
   WHERE datname = '<DB_NAME>'
     AND state LIKE 'idle in transaction%'
     AND state_change < now() - interval '5 minutes';
   ```

   - Expect: a row with `ended` = `t` for each session, and new requests work again
   - If not: go to step 6

6. **Restart the application that holds the most.** Its pools close, and it connects again. A rolling restart starts new copies before it stops old ones, and they need connections too.

   ```bash
   kubectl -n $NAMESPACE rollout restart deployment/<DEPLOYMENT>
   kubectl -n $NAMESPACE rollout status deployment/<DEPLOYMENT> --timeout=5m
   ```

   - Expect: `successfully rolled out`
   - If not: go to step 7

7. **Run fewer copies for now.** Fewer copies hold fewer connections. Choose a number that can still carry the traffic.

   ```bash
   kubectl -n $NAMESPACE scale deployment/<DEPLOYMENT> --replicas=<COPIES>
   ```

   - Expect: `used` in step 2 goes down within a minute
   - If not: call the person who looks after the database

## Make sure it is over

8. **Count again, twice, a minute apart.**

   ```sql
   SELECT state, count(*) FROM pg_stat_activity
   WHERE backend_type = 'client backend'
   GROUP BY state
   ORDER BY count(*) DESC;
   ```

   - Expect: the number stays well below the limit
   - If not: go to step 3

9. **Open the application, and do what your users do.** Look at its error rate too.

   - Expect: no new `too many clients` in the logs

## When it is not this

- **A pooler such as PgBouncer is full.** The error then comes from the pooler, and Postgres has free slots. Look at `SHOW POOLS;` in its admin console: `cl_waiting` counts who waits.
- **One role or one database has a limit of its own.** The error says `too many connections for role` or `for database`. Look at `rolconnlimit` in `pg_roles` and `datconnlimit` in `pg_database`. `-1` means no limit.
- **Raising `max_connections` is not a quick fix.** It needs a restart of Postgres, and each connection takes memory.

## Afterwards

- Add up the pools: copies of the application × size of each pool must stay below `max_connections`, with room for migrations and people.
- Set `idle_in_transaction_session_timeout`, so that Postgres ends such sessions itself.
- Set an alert on used connections, so that the next one comes before the limit and not at it.
