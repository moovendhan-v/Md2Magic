---
app: md2video
version: 1
title: Autoscale ECS Fargate cleanly
format: wide
theme: light
accent: "#0284c7"
transition: slide
voice: am_michael
music: none
---

# Autoscale ECS Fargate cleanly

@use title

Match running tasks to real load without thrashing

@say Running fixed container counts wastes money at night and drops requests during peak traffic. Target tracking adjusts task counts automatically.

## Scale out and back in

@use diagram

```md2arch
diagram architecture
direction right

alb "ALB" [icon: aws-elb]
ecs "Fargate Service" [icon: aws-fargate]
cw "CloudWatch Metric" [icon: aws-cloudwatch]

1. alb -> ecs : Incoming requests
2. ecs -> cw : CPU & request count
3. cw --> ecs : Adjust desired count
```

@say Your load balancer distributes traffic across healthy Fargate tasks.
@step 1: Tasks report CPU, memory, or requests-per-target to CloudWatch.
@step 2: When the metric crosses your target, target tracking adds tasks right away.
@step 3: Scale-in waits longer so brief lulls do not trigger constant churn.

## Define target tracking in Terraform

@use code

```hcl scaling.tf
resource "aws_appautoscaling_policy" "cpu" {
  name               = "cpu-target"
  policy_type        = "TargetTrackingScaling"
  resource_id        = aws_appautoscaling_target.api.resource_id
  scalable_dimension = "ecs:service:DesiredCount"
  service_namespace  = "ecs"
  target_tracking_scaling_policy_configuration {
    target_value       = 60
    scale_out_cooldown = 60
    scale_in_cooldown  = 300
    predefined_metric_specification {
      predefined_metric_type = "ECSServiceAverageCPUUtilization"
    }
  }
}
```

@say Keeping scale-out short and scale-in slower prevents flapping under bursty traffic.
@say Pair CPU scaling with ALBRequestCountPerTarget when API latency matters more than raw CPU.

## Guardrails before enabling

@use checklist

- [x] Set min_capacity >= 2 across AZs
- [x] Cap max_capacity to protect DB pools
- [ ] Scale-in cooldown longer than scale-out
- [ ] Load test scaling speed before launch

@say Always cap max tasks below what your downstream database connections can survive.
