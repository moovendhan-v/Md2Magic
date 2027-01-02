---
app: md2video
version: 1
title: Namespace ResourceQuotas
format: wide
theme: light
accent: "#1d848b"
transition: wipe
voice: bm_george
music: none
---

# Namespace ResourceQuotas

@use title

Stop one runaway team from starving the whole cluster

@say Enforce hard CPU, memory, and pod count caps per namespace using ResourceQuota.

## Key points to watch

@use cards

- :network: Pair LimitRange: Supply defaults for containers missing specs
- :save: Fair sharing: Protect prod from noisy staging tests
- :file-text: Track usage: Watch kubectl describe quota regularly

@say Pair LimitRange, Supply defaults for containers missing specs
@say Fair sharing, Protect prod from noisy staging tests
@say Track usage, Watch kubectl describe quota regularly

## Practical example

@use code

```yaml
spec:
  hard:
    requests.cpu: "8"
    requests.memory: 16Gi
    pods: "40"
```

@say Stop one runaway team from starving the whole cluster

## Rollout checklist

@use checklist

- [x] Pair LimitRange verified in staging
- [ ] Fair sharing verified in staging
- [ ] Track usage verified in staging

@say Confirm pair limitrange and fair sharing before shipping.
