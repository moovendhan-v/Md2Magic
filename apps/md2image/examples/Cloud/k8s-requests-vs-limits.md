---
app: md2image
version: 1
title: Stop OOMKills in Kubernetes pods
sizes: linkedin, x
theme: light
accent: "#1e3a8f"
background: grid
font: clean
---

# Stop **OOMKills** in<br>Kubernetes pods

@use title
@label Kubernetes

Why requests and limits behave very differently

## Requests vs limits

@use compare
@background plain

| Setting | CPU | Memory |
| --- | --- | --- |
| Request | Scheduler reservation | Scheduler reservation |
| Limit | Throttled when hit | Pod OOMKilled |

## Safe starting manifest

@use code

```yaml pod.yaml
resources:
  requests:
    cpu: "250m"
    memory: "256Mi"
  limits:
    memory: "256Mi"
```

## Three hard-earned rules

@use cards

- :circle-check: Match memory request and limit: Avoids surprise evictions
- :gauge: Skip tight CPU limits: Prevent artificial p99 throttling
- :activity: Measure real usage: Tune from p95 dashboards, not guesses

## Pod sizing checklist

@use checklist
@background plain

- [x] Every container sets memory request and limit
- [x] Alerts watch OOMKilled restarts
- [ ] Right-size after one week of metrics

## Measure before **capping**

@use title
@background field

CPU throttles smoothly; memory kills brutally. Size both from real production profiles.

@button Share with your platform team

```caption
Over-tight CPU limits silently double p99 latency, while missing memory requests trigger random evictions under node pressure. Set memory requests equal to limits and tune from observed usage.

#kubernetes #devops #sre #containers
```
