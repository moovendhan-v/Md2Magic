---
app: md2video
version: 1
title: Safe node drains with Kubernetes PDBs
format: square
theme: dark
accent: "#0ea5e9"
transition: fade
voice: bf_emma
music: none
---

# Safe node drains with Kubernetes PDBs

@use title

Upgrade cluster nodes without dropping all replicas

@say When you drain a node for patching, Kubernetes can evict every replica of your API at the same time unless a PodDisruptionBudget sets a floor.

## What a PDB guards

@use code

```yaml pdb.yaml
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: api-pdb
spec:
  minAvailable: 2
  selector:
    matchLabels:
      app: api
```

@say Setting minAvailable to two tells Kubernetes to keep at least two healthy pods running during voluntary disruptions.
@say You can also use maxUnavailable such as one or twenty-five percent for large deployments.

## Voluntary vs involuntary

@use versus

### Protected by PDB

- Node drains and cordons
- Cluster autoscaler scale-down
- Rolling node OS upgrades

### Not blocked by PDB

- Sudden hardware failure
- Kernel panic on a node
- Manual kubectl delete pod

@say PDBs protect against planned maintenance, not sudden crashes.

## Avoid the deadlock trap

@use cards

- :circle-x: minAvailable equals replicas: Node drain blocks forever
- :circle-check: Leave headroom: At least one replica free to move
- :clock: Multiple AZs: Combine PDBs with topology spread constraints

@say Never set minAvailable equal to your total replica count, or node upgrades will hang indefinitely.
