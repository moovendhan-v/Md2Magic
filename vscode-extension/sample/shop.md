# Shop

How an order gets from the cart to the warehouse.

## The whole system

> **Summary:** The shop takes the order, and a worker packs it later. Read [the runbook](runbook.md) when it stops.

```md2arch
people [icon: users]
shop "Shop API" [icon: aws-lambda]
orders "Orders" [icon: aws-sqs]
worker "Packing" [icon: aws-ec2]

people -> shop: 1. order
shop -> orders: 2. keep
orders -> worker: 3. pack
```

## Limits

| Plan | Orders a day |
| --- | --- |
| Free | 100 |
| Team | 10,000 |

## Talk

```md2slides
# How we sell

One order, three steps

---

# What we need

- A queue
- A worker
```

## What is kept

```dbml
Table orders {
  id bigint [pk]
  Note: 'What somebody bought.'
}

Table lines {
  id bigint [pk]
  order_id bigint [ref: > orders.id]
}
```
