---
app: md2docs
---
# Online shop

How an order travels from the browser to the warehouse, and what keeps the shop fast on a busy day.

## Checkout architecture

@summary: The API saves each order itself, so a busy day makes everyone wait.

```md2arch
direction right
customer "Customer" [icon: user, sends: 80/s]
group aws "AWS" [icon: cloud] {
  alb "Load balancer" [icon: aws-elb]
  api "API | ECS Fargate" [icon: aws-fargate, handles: 50/s, scale: 2-10]
  db "Orders | Aurora" [icon: aws-aurora]
}
1. customer -> alb : HTTPS
2. alb -> api
3. api -> db : Save
```

@audio 1: A customer clicks on buy, and the order reaches the load balancer.
@audio 2: The load balancer picks an API server that has time.
@audio 3: The API saves the order in the database, and then it answers.

| Service | Starts with | Grows to |
| --- | --- | --- |
| API | 2 copies | 10 |

## Talk for the team

Ten minutes, for everyone who joins the project.

````md2slides
# How we sell a mug
From one click to the warehouse

Note: Welcome everyone. Ask who has bought something online this week.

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
- [ ] A queue keeps what has to wait
