---
app: md2video
version: 1
title: Block SSRF against cloud metadata
format: wide
theme: dark
accent: "#881337"
transition: push
voice: bf_emma
music: none
---

# Block SSRF against cloud metadata

@use title

Stop user-supplied URLs from leaking IAM credentials

@say Whenever your backend fetches a user-provided URL — like a webhook test or image importer — an attacker can point it at internal services or the AWS metadata IP.

## Trace the SSRF attack

@use diagram

```md2arch
diagram architecture
direction right

att "Attacker" [icon: user]
api "Image Fetcher" [icon: aws-ec2]
meta "Metadata IP" [icon: aws-iam]

1. att -> api : url=http://169.254.169.254
2. api -> meta : Fetches IAM role creds
```

@say The server makes the HTTP request from inside your VPC, bypassing public firewalls.
@step 1: The attacker passes the link-local metadata address instead of an image URL.
@step 2: Under old IMDSv1, one GET request returns temporary IAM credentials.

## Require IMDSv2 in Terraform

@use code

```hcl ec2.tf
resource "aws_instance" "app" {
  ami           = var.ami_id
  instance_type = "t3.small"

  metadata_options {
    http_tokens                 = "required"
    http_put_response_hop_limit = 1
  }
}
```

@say Setting http_tokens to required enforces IMDSv2, which demands a session token via PUT before any metadata read.

## Defense-in-depth checklist

@use checklist

- [x] Enforce IMDSv2 across EC2 and launch templates
- [x] Block private, loopback, and link-local IPs after DNS lookup
- [ ] Allow only https scheme on user URLs
- [ ] Disable redirects to internal hosts

@say Validate the resolved IP address right before connecting so DNS rebinding cannot sneak past your filter.
