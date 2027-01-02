---
app: md2image
version: 1
title: On-Demand vs Provisioned DynamoDB Capacity
sizes: story, instagram
theme: light
accent: "#c91375"
background: grid
font: clean
---

# On-Demand vs Provisioned DynamoDB **Capacity**

@use title
@label NoSQL

Stop overpaying idle capacity or throttling sudden spikes

## Step by step

@use steps
@background plain

1. Start On-Demand: Measure real patterns before tuning
2. Burst buffer: Provisioned still needs headroom
3. Switch easy: Toggle mode without downtime

## At a glance

@use code

```text
On-Demand:   pay per request, handles sudden spikes
Provisioned: cheaper for flat predictable 24/7 traffic
```

## Quick check

@use checklist
@background plain

- [x] Start On-Demand checked
- [ ] Burst buffer checked
- [ ] Switch easy checked

## Keep it **simple**

@use punch

```caption
Pick On-Demand for unpredictable traffic and Provisioned with autoscaling for steady high load.

Stop overpaying idle capacity or throttling sudden spikes

#dynamodbondemandvsprovisioned #aws
```
