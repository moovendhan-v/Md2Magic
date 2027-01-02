---
app: md2video
version: 1
title: Kubernetes RBAC Best Practices
format: wide
theme: dark
accent: "#aa33e1"
transition: sheet
voice: am_michael
music: none
---

# Kubernetes RBAC Best Practices

@use title

Replace cluster-admin bindings with scoped Roles

@say Grant namespace-scoped Roles and dedicated ServiceAccounts instead of broad ClusterRoleBindings.

## Key points to watch

@use cards

- :server: Per-app SA: Never share the default ServiceAccount
- :network: No automount: Disable token mount when unused
- :save: Audit bindings: Review cluster-admin quarterly

@say Per-app SA, Never share the default ServiceAccount
@say No automount, Disable token mount when unused
@say Audit bindings, Review cluster-admin quarterly

## Practical example

@use code

```yaml
rules:
  - apiGroups: [""]
    resources: ["pods", "pods/log"]
    verbs: ["get", "list"]
```

@say Replace cluster-admin bindings with scoped Roles

## Rollout checklist

@use checklist

- [x] Per-app SA verified in staging
- [ ] No automount verified in staging
- [ ] Audit bindings verified in staging

@say Confirm per-app sa and no automount before shipping.
