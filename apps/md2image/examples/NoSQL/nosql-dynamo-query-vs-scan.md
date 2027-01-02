---
app: md2image
version: 1
title: DynamoDB Query vs Scan at a Glance
sizes: github, blog
theme: dark
accent: "#72e74b"
background: glow
font: mono
---

# DynamoDB Query vs Scan at a **Glance**

@use title
@label NoSQL

Never call Scan on production request paths

## Key takeaways

@use cards
@background plain

- :check: Filter trap: FilterExpression still bills scanned bytes
- :circle-check: Use GSI: Add secondary index for alternate lookups
- :layers: Limit Scan: Reserve only for rare offline exports

## Quick reference

@use code

```text
Query: O(matching items) — fast, cheap, scalable
Scan:  O(entire table)   — slow, costly, throttles
```

## Action checklist

@use checklist
@background plain

- [x] Filter trap checked
- [ ] Use GSI checked
- [ ] Limit Scan checked

## Save this **NoSQL** note

@use title
@background field

Never call Scan on production request paths

@button Bookmark for later

```caption
Query jumps straight to one partition key; Scan reads every single item in the entire table.

Never call Scan on production request paths

#dynamodbqueryvsscan #filterexpression
```
