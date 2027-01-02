---
app: md2video
version: 1
title: RDS Multi-AZ vs Read Replicas
format: square
theme: dark
accent: "#d336c3"
transition: cut
voice: af_heart
music: none
---

# RDS Multi-AZ vs Read Replicas

@use title

Pick high availability vs read scaling on RDS

@say Understand automatic failover with Multi-AZ standby versus asynchronous scaling with read replicas.

## Practical example

@use terminal

```console
$ aws rds describe-db-instances \
  --query "DBInstances[].{ID:DBInstanceIdentifier,MultiAZ:MultiAZ}"
```

@say Pick high availability vs read scaling on RDS

## Step by step

@use steps

1. Multi-AZ: Baseline current behavior first.
2. Read replica: Make the smallest safe change.
3. Combine both: Monitor after rollout.

@say Start by checking multi-az.
@say Apply read replica carefully.
@say Finish with combine both and watch metrics.

## Remember this

@use cards

- :save: Multi-AZ: Synchronous standby for auto failover
- :file-text: Read replica: Async copy serving read queries
- :activity: Combine both: HA standby plus read scaling

@say Multi-AZ, Synchronous standby for auto failover
@say Read replica, Async copy serving read queries
@say Combine both, HA standby plus read scaling
