---
app: md2video
version: 1
title: Cursor vs offset pagination
format: square
theme: light
accent: "#2563eb"
transition: wipe
voice: bf_emma
music: none
---

# Cursor vs offset pagination

@use title

Stop scanning thousands of rows just to skip them

@say Offset pagination works fine on page one. By page five hundred, your database wastes time reading and throwing away rows, and new inserts cause duplicate items.

## Offset vs cursor

@use versus

### Offset pagination

- Scans and discards skipped rows
- Duplicates items when rows insert
- Easy to jump to page 20

### Cursor pagination

- Jumps straight to last seen ID
- Stable during live writes
- Best for feeds and infinite scroll

@say Offset forces Postgres to walk past every skipped row on every page load.
@say Cursor pagination picks up immediately after the last item returned, staying fast no matter how deep you scroll.

## Use a keyset query

@use code

```sql feed.sql
SELECT id, created_at, title
FROM posts
WHERE (created_at, id) < ($1, $2)
ORDER BY created_at DESC, id DESC
LIMIT 20;
```

@say Pass the previous row's timestamp and ID as a tuple comparison.
@say Paired with a composite index on created_at and id, the database jumps straight to the next twenty rows.

## Return the next cursor

@use api

```api
GET /v1/posts?limit=20&cursor=eyJ0IjoxfQ

200 OK
{
  "items": [],
  "nextCursor": "eyJ0IjoyfQ",
  "hasMore": true
}
```

@say Encode the last item's timestamp and ID as an opaque string cursor.
@say Send nextCursor and hasMore so clients never have to guess when to stop loading.

## Watch deep-page latency

@use bars

| Page | Milliseconds |
| --- | --- |
| Offset page 1 | 4 |
| Offset page 500 | 180 |
| Cursor page 500 | 5 |

@say Offset queries slow down steadily as the page number climbs.
@say Cursor lookups stay nearly flat whether you are on page one or page five hundred.

## Switch safely

@use steps

1. Add a composite index matching the sort order.
2. Fetch limit plus one rows to detect hasMore.
3. Always include a unique tie-breaker like id.

@say Add the matching index before switching production traffic.
@say Query one extra row to know if another page exists without running a slow count query, and break timestamp ties with the primary key.
