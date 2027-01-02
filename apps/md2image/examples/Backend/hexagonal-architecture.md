---
app: md2image
version: 1
title: Ports & Adapters in one minute
sizes: carousel, slide
theme: light
accent: "#047857"
background: plain
font: bold
---

# **Ports & Adapters**<br>in one minute

@use title
@label Architecture

Keep business logic safe from framework and database churn

## Core sits in the center

@use diagram

```md2arch
diagram architecture
direction right

http "HTTP Controller" [icon: web]
core "Domain Service" [icon: code]
db "Postgres Adapter" [icon: postgres]

1. http -> core : Calls use case
2. core -> db : Uses Repository port
```

## Define a small port interface

@use code
@background dots

```ts port.ts
export interface OrderRepository {
  save(order: Order): Promise<void>;
  findById(id: string): Promise<Order | null>;
}
```

## Practical benefits

@use cards

- :flask-conical: Fast unit tests: Swap Postgres for an in-memory map
- :refresh-cw: Easy swaps: Replace Express, Fastify, or SQS at the edges
- :layers: Clear boundaries: Business rules never import HTTP types

## Avoid over-engineering

@use checklist
@background plain

- [x] Apply where business rules actually evolve
- [x] Skip unnecessary layers on tiny CRUD endpoints

## Protect the **core rules**

@use title
@background field

Let frameworks and databases depend on your domain — never the other way around.

@button Save for architecture notes

```caption
Hexagonal architecture (Ports and Adapters) keeps domain logic framework-free so core workflows stay fast to test and easy to evolve. Use it where rules are rich, not as ceremony around simple CRUD.

#architecture #backend #typescript #cleancode
```
