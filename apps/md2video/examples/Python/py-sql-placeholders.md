---
app: md2video
version: 1
title: Parameterize SQL Queries in psycopg
format: square
theme: dark
accent: "#bcd336"
transition: slide
voice: af_heart
music: none
---

# Parameterize SQL Queries in psycopg

@use title

Keep user strings separate from SQL commands always

@say Pass query parameters as a tuple to cursor.execute instead of using f-strings.

## Practical example

@use diff

```diff
-cur.execute(f"SELECT * FROM users WHERE email = '{e}'")
+cur.execute("SELECT * FROM users WHERE email = %s", (e,))
```

@say Keep user strings separate from SQL commands always

## Step by step

@use steps

1. Blocks SQLi: Baseline current behavior first.
2. Reuses plans: Make the smallest safe change.
3. ORM safe too: Monitor after rollout.

@say Start by checking blocks sqli.
@say Apply reuses plans carefully.
@say Finish with orm safe too and watch metrics.

## Remember this

@use cards

- :save: Blocks SQLi: Driver quotes and binds safely
- :file-text: Reuses plans: Query shape stays consistent
- :activity: ORM safe too: Watch raw text() fragments

@say Blocks SQLi, Driver quotes and binds safely
@say Reuses plans, Query shape stays consistent
@say ORM safe too, Watch raw text() fragments
