---
app: md2image
version: 1
title: Name Trace Spans Clearly & Low-Cardinality
sizes: carousel, blog
theme: dark
accent: "#a01bda"
background: dots
font: bold
---

# Name Trace Spans Clearly & **Low-Cardinality**

@use title
@label Observability

Keep span names clean like `GET /orders/:id`, never raw URLs

## Copy-paste pattern

@use code
@background plain

```text
Good span: "GET /orders/:id"  attr: { order.id: "o_42" }
Bad span:  "GET /orders/o_42" (fragments every report!)
```

## Three things to remember

@use cards

- :file-text: Clean charts: Groups all order lookups together
- :activity: Rich search: Filter errors by attribute easily
- :check: Always end: Close spans inside finally blocks

## Before you ship

@use checklist
@background plain

- [x] Clean charts checked
- [ ] Rich search checked
- [ ] Always end checked

## Save this **Observability** note

@use title
@background field

Keep span names clean like `GET /orders/:id`, never raw URLs

@button Bookmark for later

```caption
Attach dynamic IDs and payloads as span attributes instead of stuffing them inside span titles.

Keep span names clean like `GET /orders/:id`, never raw URLs

#opentelemetryspannaming #attributes
```
