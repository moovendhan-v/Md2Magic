---
app: md2video
version: 1
title: Cache-aside pattern with Redis
format: wide
theme: dark
accent: "#dc2626"
transition: slide
voice: am_michael
music: none
---

# Cache-aside reads with Redis

@use title

Serve hot reads in milliseconds without stale chaos

@say Repeated database queries for the same popular record waste CPU. Cache-aside puts Redis in front of the database while keeping Postgres as the source of truth.

## Follow a read request

@use diagram

```md2arch
diagram architecture
direction right

api "API Server" [icon: nodejs]
cache "Redis" [icon: redis]
db "PostgreSQL" [icon: postgres]

1. api -> cache : GET product:42
2. api -> db : On miss, query row
3. api -> cache : SET with TTL jitter
```

@say On every read, the API checks Redis first.
@step 1: If Redis has the key, return it immediately with no database query.
@step 2: On a miss, fetch the authoritative row from PostgreSQL.
@step 3: Store the result in Redis with a short expiry before returning.

## Write the helper cleanly

@use code

```ts cache.ts
async function getProduct(id: string) {
  const key = `product:${id}`;
  const hit = await redis.get(key);
  if (hit) return JSON.parse(hit);

  const row = await db.products.findById(id);
  const ttl = 300 + Math.floor(Math.random() * 60);
  await redis.set(key, JSON.stringify(row), { EX: ttl });
  return row;
}
```

@say Check the cache, fall back to the database on a miss, and write the value back.
@say Adding random jitter to the TTL stops thousands of keys from expiring at the exact same second.

## Compare latency under load

@use bars

| Path | Milliseconds |
| --- | --- |
| Cache miss (DB query) | 48 |
| Cache hit (Redis) | 2 |

@say A cache miss pays the full database round trip.
@say Subsequent reads return from memory in just a couple of milliseconds.

## Guard against cache traps

@use cards

- :refresh-cw: Write invalidation: Delete the key after updating the DB
- :clock: TTL jitter: Spread expirations to avoid thundering herds
- :circle-x: Cache failure: Fall back to DB instead of crashing

@say Delete the cached entry whenever a row changes so stale data disappears quickly.
@say Always catch Redis timeouts and fall back gracefully to the database for critical reads.

## The golden rule

@use words

Cache what is read often and safe to rebuild.

@say If losing Redis breaks your app permanently, it is a database, not a cache.
