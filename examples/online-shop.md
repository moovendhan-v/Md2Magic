---
app: md2docs
---
# Online shop

How an order travels from the browser to the warehouse, and what keeps the shop fast on a busy day.

## Checkout architecture

@summary: The shop answers right away, and the workers do the rest.

```md2arch
direction right
customer "Customer" [icon: user, sends: 80/s]
group aws "AWS" [icon: cloud] {
  alb "Load balancer" [icon: aws-elb]
  api "API | ECS Fargate" [icon: aws-fargate, handles: 50/s, scale: 2-10]
  jobs "Orders | SQS" [icon: aws-sqs]
  workers "Workers | ECS" [icon: aws-ecs, handles: 30/s, scale: 2-20]
  db "Orders | Aurora" [icon: aws-aurora]
}
1. customer -> alb : HTTPS
2. alb -> api
3. api -> jobs : Order placed
4. jobs --> workers
5. workers -> db : Save
```

@audio 1: A customer clicks on buy, and the order reaches the load balancer.
@audio 2: The load balancer picks an API server that has time.
@audio 3: The API puts the order into a queue, and answers right away.
@audio 4: A worker takes the order as soon as it is free.
@audio 5: And at the end, the order is saved in the database.

| Service | Starts with | Grows to |
| --- | --- | --- |
| API | 2 copies | 10 |
| Workers | 2 copies | 20 |

## Talk for the team

Ten minutes, for everyone who joins the project.

````md2slides
# How we sell a mug
From one click to the warehouse

Note: Welcome everyone. Ask who has bought something online this week.

---

## Why a queue

- The shop answers at once, even on a busy day
- Nothing is lost when a worker stops
- Every order is saved exactly once

Note: Open the diagram's Live traffic and press Rush here.

---

## Three numbers to remember

:::stats
- 2 | API servers on a quiet day
- 10 | on the busiest day
- 0 | orders lost
:::
````

## When it gets busy

- [x] The API grows with the traffic
- [x] The queue keeps what has to wait
- [ ] Workers pause at night
