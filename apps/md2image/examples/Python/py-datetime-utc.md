---
app: md2image
version: 1
title: Always Use Timezone-Aware UTC Datetimes
sizes: github, blog
theme: light
accent: "#179285"
background: glow
font: narrow
---

# Always Use Timezone-Aware UTC **Datetimes**

@use title
@label Python

Stop calling deprecated naive datetime.utcnow() in Python

## Key takeaways

@use cards
@background plain

- :tag: Naive trap: Mixing aware + naive raises TypeError
- :database: Clean JSON: .isoformat() outputs explicit +00:00
- :server: Python 3.12+: utcnow() is formally deprecated

## Quick reference

@use code

```diff
-now = datetime.utcnow()
+now = datetime.now(timezone.utc)
```

## Action checklist

@use checklist
@background plain

- [x] Naive trap checked
- [ ] Clean JSON checked
- [ ] Python 3.12+ checked

## Save this **Python** note

@use title
@background field

Stop calling deprecated naive datetime.utcnow() in Python

@button Bookmark for later

```caption
Use datetime.now(timezone.utc) everywhere so comparisons and ISO formatting never crash.

Stop calling deprecated naive datetime.utcnow() in Python

#datetimetimezoneutc #utcnowdeprecated
```
