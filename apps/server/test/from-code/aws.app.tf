locals {
  name  = "shop-${terraform.workspace}"
  queue = aws_sqs_queue.jobs.url
  tags  = { app = "shop", "team/owner" = "web" }
}

resource "aws_lb" "web" {
  name            = local.name
  subnets         = aws_subnet.public[*].id
  security_groups = [aws_security_group.app.id]
}
resource "aws_lb_target_group" "api" {
  port     = 8080
  protocol = "HTTP"
  vpc_id   = aws_vpc.main.id
}
resource "aws_lb_listener" "https" {
  load_balancer_arn = aws_lb.web.arn
  port              = 443
  certificate_arn   = aws_acm_certificate.web.arn
  default_action {
    type             = "forward"
    target_group_arn = aws_lb_target_group.api.arn
  }
}
resource "aws_acm_certificate" "web" { domain_name = "shop.example.com" }

resource "aws_ecs_cluster" "main" { name = local.name }
resource "aws_ecr_repository" "api" { name = "shop/api" }

resource "aws_ecs_task_definition" "api" {
  family             = "api"
  task_role_arn      = aws_iam_role.api.arn
  execution_role_arn = aws_iam_role.execution.arn
  container_definitions = jsonencode([{
    name  = "api"
    image = "${aws_ecr_repository.api.repository_url}:latest"
    environment = [
      { name = "DATABASE_URL", value = "postgres://shop:${var.db_password}@${aws_db_instance.main.endpoint}/shop" },
      { name = "QUEUE_URL", value = local.queue },
      { name = "API_TOKEN", value = "<CANARY_TF_2>" },
    ]
  }])
}
resource "aws_ecs_service" "api" {
  name            = "api"
  cluster         = aws_ecs_cluster.main.id
  task_definition = aws_ecs_task_definition.api.arn
  desired_count   = 2
  launch_type     = "FARGATE"
  network_configuration {
    subnets         = [for s in aws_subnet.private : s.id]
    security_groups = [aws_security_group.app.id]
  }
  load_balancer {
    target_group_arn = aws_lb_target_group.api.arn
    container_name   = "api"
    container_port   = 8080
  }
  depends_on = [aws_lb_listener.https]
}

resource "aws_ecs_task_definition" "worker" {
  family                = "worker"
  task_role_arn         = aws_iam_role.worker.arn
  container_definitions = <<-JSON
    [{ "name": "worker", "image": "${aws_ecr_repository.api.repository_url}:latest",
       "environment": [{ "name": "QUEUE_URL", "value": "${local.queue}" }, { "name": "KEY", "value": "<CANARY_TF_3>" }] }]
  JSON
}
resource "aws_ecs_service" "worker" {
  name            = "worker"
  cluster         = aws_ecs_cluster.main.id
  task_definition = aws_ecs_task_definition.worker.arn
  launch_type     = "FARGATE"
  network_configuration { subnets = values(aws_subnet.private)[*].id }
}

resource "aws_appautoscaling_target" "api" {
  min_capacity       = 2
  max_capacity       = 10
  resource_id        = "service/${aws_ecs_cluster.main.name}/${aws_ecs_service.api.name}"
  scalable_dimension = "ecs:service:DesiredCount"
  service_namespace  = "ecs"
}

resource "aws_db_subnet_group" "main" { subnet_ids = values(aws_subnet.private)[*].id }
resource "aws_db_instance" "main" {
  engine               = "postgres"
  instance_class       = "db.t4g.medium"
  username             = "shop"
  password             = var.db_password
  db_subnet_group_name = aws_db_subnet_group.main.name
}

resource "aws_sqs_queue" "jobs" {
  redrive_policy = jsonencode({ deadLetterTargetArn = aws_sqs_queue.failed.arn, maxReceiveCount = 5 })
}
resource "aws_sqs_queue" "failed" {}
resource "aws_s3_bucket" "invoices" { bucket = "${local.name}-invoices" }
resource "aws_s3_bucket_versioning" "invoices" {
  bucket = aws_s3_bucket.invoices.id
  versioning_configuration { status = "Enabled" }
}

data "aws_iam_policy_document" "ecs" {
  statement {
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["ecs-tasks.amazonaws.com"]
    }
  }
}
resource "aws_iam_role" "execution" { assume_role_policy = data.aws_iam_policy_document.ecs.json }
resource "aws_iam_role" "api" { assume_role_policy = data.aws_iam_policy_document.ecs.json }
resource "aws_iam_role" "worker" { assume_role_policy = data.aws_iam_policy_document.ecs.json }
data "aws_iam_policy_document" "invoices" {
  statement {
    actions   = ["s3:PutObject"]
    resources = ["${aws_s3_bucket.invoices.arn}/*"]
  }
}
resource "aws_iam_role_policy" "worker" {
  role   = aws_iam_role.worker.id
  policy = data.aws_iam_policy_document.invoices.json
}

/* Alerts go to
   the team. */
module "alerts" {
  source  = "terraform-aws-modules/sns/aws"
  version = "6.0"
  name    = "alerts-${aws_sqs_queue.failed.name}"
}
