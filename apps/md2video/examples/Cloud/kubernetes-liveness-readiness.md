---
app: md2video
version: 1
title: Kubernetes probes explained
format: square
theme: dark
accent: "#326ce5"
transition: fade
voice: bf_emma
music: none
---

# Kubernetes probes explained

@use title

Startup, readiness, and liveness without crash loops

@say Misconfigured probes cause mysterious restarts and dropped traffic. Each of the three Kubernetes probes answers a different question.

## Compare the three probes

@use compare

| Probe | Question | On failure |
| --- | --- | --- |
| Startup | Has it booted? | Blocks other probes |
| Readiness | Ready for traffic? | Drops from Service |
| Liveness | Is it stuck? | Restarts container |

@say The startup probe gives slow apps time to boot before other checks run.
@say Readiness removes a busy or warming pod from the Service without killing it.
@say Liveness restarts a container only when it can no longer recover on its own.

## Where traffic flows

@use diagram

```md2arch
diagram architecture
direction right

svc "Service" [icon: k8s-service]
podA "Pod A (Ready)" [icon: k8s-pod]
podB "Pod B (Not ready)" [icon: k8s-pod]

1. svc -> podA : Routes requests
2. podB --> svc : Removed from endpoints
```

@say The Kubernetes Service tracks only healthy endpoints.
@step 1: Ready pods keep receiving user requests.
@step 2: A pod failing readiness stays alive while it finishes warming or waits on a dependency.

## Wire probes cleanly

@use code

```yaml deployment.yaml
startupProbe:
  httpGet: { path: /healthz, port: 8080 }
  failureThreshold: 30
  periodSeconds: 5
readinessProbe:
  httpGet: { path: /readyz, port: 8080 }
  periodSeconds: 5
livenessProbe:
  httpGet: { path: /livez, port: 8080 }
  periodSeconds: 10
```

@say Keep endpoints separate so you control each reaction.
@say Give startup enough budget for cold starts, and keep liveness lightweight and fast.

## Avoid the classic trap

@use cards

- :circle-x: Database in liveness: A DB blip restarts every pod at once
- :circle-check: Database in readiness: Traffic pauses cleanly until recovery
- :clock: Timeout margins: Leave headroom for garbage collection pauses

@say Never check an external database inside your liveness probe, or one outage triggers a restart storm.
@say Put dependency checks in readiness so Kubernetes drains traffic safely until the dependency returns.

## One rule to remember

@use words

Restart only what a restart can actually fix.

@say Keep liveness strictly about the process itself. Let readiness handle dependencies.
