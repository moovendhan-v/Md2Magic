---
app: md2video
version: 1
title: Always Use utf8mb4 in MySQL
format: square
theme: dark
accent: "#da2f46"
transition: cut
voice: am_michael
music: none
---

# Always Use utf8mb4 in MySQL

@use title

Fix broken emojis and multi-byte text permanently

@say Use utf8mb4 character sets instead of legacy 3-byte utf8 to support every Unicode character.

## Practical example

@use code

```sql
CREATE TABLE messages (
  id BIGINT PRIMARY KEY,
  body TEXT
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

@say Fix broken emojis and multi-byte text permanently

## Step by step

@use steps

1. Legacy trap: Baseline current behavior first.
2. Match client: Make the smallest safe change.
3. Consistent collation: Monitor after rollout.

@say Start by checking legacy trap.
@say Apply match client carefully.
@say Finish with consistent collation and watch metrics.

## Remember this

@use cards

- :save: Legacy trap: Old MySQL utf8 drops 4-byte emojis
- :file-text: Match client: Set connection charset to utf8mb4 too
- :activity: Consistent collation: Prevent case-sensitivity surprises

@say Legacy trap, Old MySQL utf8 drops 4-byte emojis
@say Match client, Set connection charset to utf8mb4 too
@say Consistent collation, Prevent case-sensitivity surprises
