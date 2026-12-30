---
app: md2video
version: 1
title: An online shop on AWS
music: focus
theme: dark
---

# An online shop on AWS

What happens between the button and the parcel

@say Someone presses buy. What has to happen, so that nothing gets lost, even on the busiest day?

## The one thing that must not happen

@use punch

A paid order gets lost.

@say A paid order gets lost.

## The whole system

```md2arch
diagram architecture
direction right

user "Customer" [icon: users]

group aws "AWS Cloud" [icon: cloud, color: #f59e0b] {
  cdn "CloudFront" [icon: aws-cloudfront]
  gate "API Gateway" [icon: aws-api-gateway]
  group vpc "Private network" [icon: aws-vpc, color: #8b5cf6] {
    shop "Orders" [icon: aws-lambda]
    db "Order table" [icon: aws-dynamodb]
    queue "Queue" [icon: aws-sqs]
    pack "Warehouse" [icon: aws-fargate]
  }
  mail "Email" [icon: aws-ses]
}

1. user -> cdn : Opens the shop
2. user -> gate : Buys
3. gate -> shop
4. shop -> db : Save first
5. shop --> queue : Then tell
6. queue --> pack
7. pack --> mail : On its way
```

@say This is the whole system, from the customer on the left to the email on the right. Let's walk through it.
@step 1: The shop itself comes from a CDN, close to the customer.
@step 2: An order goes to the API gateway, the only door from outside.
@step 4: Here is the most important step. The order is saved before anything else happens.
@step 5: Only then, a message goes into the queue.
@step 6: The warehouse takes it from there, as fast as it can.
@step 7: And the customer gets an email.
@all: If any part after the table stops for an hour, no order is lost. It only waits.

## Why the queue?

### Without it
- The warehouse stops
- The shop stops too
- The customer sees an error

### With it
- The warehouse stops
- Orders wait in the queue
- The customer sees nothing of it

@say Without a queue, one broken part stops all the others.
@say With it, orders wait until the warehouse is back.

## Three things to take with you

1. :save: Save first: Then tell the others
2. :list-ordered: Put a queue between: So that one part can stop
3. :door-closed: One door: Everything else stays private

@say Save first, and then tell the others.
@say Put a queue between parts that work at a different speed.
@say And keep one door to the outside.
