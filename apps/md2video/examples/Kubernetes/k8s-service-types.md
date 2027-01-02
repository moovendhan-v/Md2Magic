---
app: md2video
version: 1
title: ClusterIP vs NodePort vs LoadBalancer
format: wide
theme: dark
accent: "#49d464"
transition: dip
voice: am_michael
music: none
---

# ClusterIP vs NodePort vs LoadBalancer

@use title

Expose Kubernetes services at the right layer

@say Pick ClusterIP for internal traffic, Ingress/LoadBalancer for external users, avoid NodePort in prod.

## Key points to watch

@use cards

- :tag: ClusterIP: Default internal-only virtual IP
- :database: NodePort: High port on every node — rarely needed
- :server: LoadBalancer: Provisions cloud LB directly

@say ClusterIP, Default internal-only virtual IP
@say NodePort, High port on every node — rarely needed
@say LoadBalancer, Provisions cloud LB directly

## Practical example

@use terminal

```console
$ kubectl get svc -o wide
```

@say Expose Kubernetes services at the right layer

## Rollout checklist

@use checklist

- [x] ClusterIP verified in staging
- [ ] NodePort verified in staging
- [ ] LoadBalancer verified in staging

@say Confirm clusterip and nodeport before shipping.
