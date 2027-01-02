---
app: md2video
version: 1
title: Design Stable Module Output Contracts
format: square
theme: light
accent: "#2324af"
transition: cut
voice: bf_emma
music: none
---

# Design Stable Module Output Contracts

@use title

Stop downstream stacks breaking on internal refactors

@say Export clear ARNs, IDs, and URLs with descriptions instead of dumping entire resource objects.

## Practical example

@use code

```hcl
output "queue_arn" {
  description = "ARN of the orders SQS queue"
  value       = aws_sqs_queue.orders.arn
}
```

@say Stop downstream stacks breaking on internal refactors

## Step by step

@use steps

1. Narrow API: Baseline current behavior first.
2. Clear docs: Make the smallest safe change.
3. Typed values: Monitor after rollout.

@say Start by checking narrow api.
@say Apply clear docs carefully.
@say Finish with typed values and watch metrics.

## Remember this

@use cards

- :file-text: Narrow API: Rename internals without breaking callers
- :activity: Clear docs: Descriptions power auto-generated READMEs
- :check: Typed values: Return strings and maps consistently

@say Narrow API, Rename internals without breaking callers
@say Clear docs, Descriptions power auto-generated READMEs
@say Typed values, Return strings and maps consistently
