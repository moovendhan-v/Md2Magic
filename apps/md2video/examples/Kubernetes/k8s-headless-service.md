---
app: md2video
version: 1
title: Headless Services for Discovery
format: square
theme: light
accent: "#6115b2"
transition: slide
voice: bf_emma
music: none
---

# Headless Services for Discovery

@use title

Let clients discover individual pod IPs directly

@say Set clusterIP to None so DNS returns every pod IP for StatefulSets and gRPC load balancing.

## Practical example

@use code

```yaml
spec:
  clusterIP: None
  selector: { app: redis }
```

@say Let clients discover individual pod IPs directly

## Step by step

@use steps

1. Direct pod DNS: Baseline current behavior first.
2. gRPC friendly: Make the smallest safe change.
3. No kube-proxy hop: Monitor after rollout.

@say Start by checking direct pod dns.
@say Apply grpc friendly carefully.
@say Finish with no kube-proxy hop and watch metrics.

## Remember this

@use cards

- :database: Direct pod DNS: redis-0.redis.ns.svc.cluster.local
- :server: gRPC friendly: Client balances across all backends
- :network: No kube-proxy hop: Connects straight to pod IP

@say Direct pod DNS, redis-0.redis.ns.svc.cluster.local
@say gRPC friendly, Client balances across all backends
@say No kube-proxy hop, Connects straight to pod IP
