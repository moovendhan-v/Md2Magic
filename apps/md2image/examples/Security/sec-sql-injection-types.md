---
app: md2image
version: 1
title: How Parameterized Queries Block All SQLi
sizes: github, blog
theme: dark
accent: "#df1679"
background: dots
font: bold
---

# How Parameterized Queries Block All **SQLi**

@use title
@label Security

Stop tautologies, UNION dumps, and stacked queries cleanly

## Key takeaways

@use cards
@background plain

- :file-text: Values only: Allow-list column/table/ORDER BY names
- :activity: ORM caution: Watch raw SQL escape hatches
- :check: Lint rule: Block template literals inside .query()

## Quick reference

@use code

```text
Input:    admin' OR 1=1--
Concat:   WHERE email = 'admin' OR 1=1--'   <- HACKED
Param $1: WHERE email = $1                 <- SAFE
```

## Action checklist

@use checklist
@background plain

- [x] Values only checked
- [ ] ORM caution checked
- [ ] Lint rule checked

## Save this **Security** note

@use title
@background field

Stop tautologies, UNION dumps, and stacked queries cleanly

@button Bookmark for later

```caption
Separate query structure from user data so database drivers treat untrusted strings strictly as literals.

Stop tautologies, UNION dumps, and stacked queries cleanly

#sqlinjection #parameterizedquery #owasp
```
