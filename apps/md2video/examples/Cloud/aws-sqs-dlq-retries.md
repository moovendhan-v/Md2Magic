---
app: md2video
version: 1
title: Handle failing jobs with SQS DLQs
format: wide
theme: dark
accent: "#ea580c"
transition: wipe
voice: bf_emma
music: none
---

# Handle failing jobs with SQS DLQs

@use title

Stop one bad message from looping forever

@say When a worker crashes on a malformed event, SQS retries it endlessly until you configure a dead-letter queue.

## Route failed messages safely

@use diagram

```md2arch
diagram architecture
direction right

q "Orders Queue" [icon: aws-sqs]
w "Worker" [icon: aws-lambda]
dlq "Dead-Letter Queue" [icon: aws-sqs]
alarm "CloudWatch Alarm" [icon: aws-cloudwatch]

1. q -> w : Deliver message
2. w --> q : Error retries up to 3x
3. q -> dlq : Move poison message
4. dlq -> alarm : Alert when depth > 0
```

@say The worker pulls messages from the main queue.
@step 1: Normal messages succeed and get deleted immediately.
@step 2: Temporary glitches retry after the visibility timeout expires.
@step 3: After maxReceiveCount failures, SQS moves the message into the DLQ.
@step 4: A CloudWatch alarm notifies your team the moment anything lands there.

## Configure the redrive policy

@use code

```hcl sqs.tf
resource "aws_sqs_queue" "orders" {
  name                       = "orders"
  visibility_timeout_seconds = 60
  redrive_policy = jsonencode({
    deadLetterTargetArn = aws_sqs_queue.dlq.arn
    maxReceiveCount     = 3
  })
}
```

@say Set visibility timeout above your worker's worst-case runtime so healthy jobs are never processed twice.
@say Three to five retries usually separates brief hiccups from permanently broken payloads.

## Safe recovery workflow

@use steps

1. Inspect the DLQ payload and worker error logs.
2. Fix the bug or bad producer schema and deploy.
3. Redrive saved messages back to the main queue.

@say Fix the root cause first before replaying failed messages.
@say Use SQS's built-in DLQ redrive to reprocess recovered events without losing customer orders.

## One rule for queues

@use words

A dead-letter queue without an alarm is just a silent trash can.

@say Always alert on ApproximateNumberOfMessagesVisible greater than zero.
