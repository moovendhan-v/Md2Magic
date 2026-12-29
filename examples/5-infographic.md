---
app: md2image
version: 1
title: What happens when you press buy
sizes: infographic
theme: light
accent: "#2563eb"
background: plain
brand: Your blog
handle: example.com/blog
---

# What happens when you press **buy**

@label System design

Seven parts of an online shop, from the button to the parcel

## Three things that must not happen

- :circle-x: A lost order: Paid, and nobody knows about it
- :copy: A second payment: You pressed the button twice
- :clock: A long wait: The page hangs until everything is done

## The way of an order

```md2arch
diagram architecture
direction right

user "Customer" [icon: users]
gate "API Gateway" [icon: aws-api-gateway]
app "Orders" [icon: aws-lambda]
queue "Queue" [icon: aws-sqs]
db "Order table" [icon: aws-dynamodb]

1. user -> gate : Buys
2. gate -> app
3. app -> db : Saves
4. app -> queue : The rest can wait
```

---

> Save the order first. Everything else can wait.

## In which order?

1. Save it: With a number that is only used once
2. Answer: The customer sees “Thank you” at once
3. Put it in the queue: Payment, mail and parcel come later
4. Try again: If one of them fails, only that one

## Before and after the queue

### Before

- The page waits for the mail
- One error stops everything

### After

- The page answers at once
- One error is tried again

## The same number twice is the same order

```ts order.ts
await db.put({
  id: request.key,
  items,
}, { ifNotExists: true });
```

# Save it for your next system design

@button Read the whole article

```caption
What happens between the button and the parcel?

Save the order first. Everything else can wait.

#systemdesign #aws
```
